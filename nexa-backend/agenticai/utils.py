# agent/services.py

import requests
import json
from django.conf import settings
import google.generativeai as genai
from google.generativeai.protos import Tool, FunctionDeclaration, Schema, Type

class BookingAgent:
    def __init__(self, auth_token):
        """
        Initializes the agent, configures the Gemini client, and defines the tool schema.
        """
        if not auth_token:
            raise ValueError("Authentication token is required.")
        self.headers = {'Authorization': f'Token {auth_token}'}
        self.api_base_url = settings.API_BASE_URL
        # --- Gemini API Configuration ---
        if not settings.GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY is not configured in settings.")
        genai.configure(api_key=settings.GEMINI_API_KEY)
        
        # Initialize the Gemini model with tool-use capabilities
        self.model = genai.GenerativeModel('gemini-2.5-flash')
        
        # --- Define the Tool Schema for Gemini ---
        self.booking_tool = Tool(
            function_declarations=[
                FunctionDeclaration(
                    name='create_booking_plan',
                    description="Creates a step-by-step plan to fulfill a user's travel booking request.",
                    parameters=Schema(
                        type=Type.OBJECT,
                        properties={
                            'steps': Schema(
                                type=Type.ARRAY,
                                description="An array of search actions to be executed in sequence.",
                                items=Schema(
                                    type=Type.OBJECT,
                                    properties={
                                        'service_type': Schema(type=Type.STRING, enum=["flights", "buses", "trains"]),
                                        'source': Schema(type=Type.STRING),
                                        'destination': Schema(type=Type.STRING),
                                        'date': Schema(type=Type.STRING, description="Date in YYYY-MM-DD format."),
                                        'price_lt': Schema(type=Type.INTEGER, description="Optional max price.")
                                    },
                                    required=["service_type", "source", "destination", "date"]
                                )
                            )
                        },
                        required=['steps']
                    )
                )
            ]
        )

    def _create_plan_with_gemini(self, query: str) -> dict:
        """
        Uses the Gemini API with the defined tool to create a multi-step plan.
        """
        try:
            # Send the query and the tool definition to the Gemini API
            response = self.model.generate_content(
                query,
                tools=[self.booking_tool]
            )
            
            # Extract the function call from the response
            function_call = response.candidates[0].content.parts[0].function_call
            if not function_call or function_call.name != "create_booking_plan":
                 return {'error': 'The model did not return a valid plan.'}

            # The arguments are returned as a native dictionary-like object
            plan = {key: value for key, value in function_call.args.items()}
            return plan

        except Exception as e:
            # Handle potential API errors or parsing issues
            return {'error': f"An error occurred with the Gemini API: {e}"}

    def _call_search_api(self, step: dict):
        """
        Calls a single search API based on a step from the plan. (No changes here)
        """
        service = step.get('service_type')
        api_url = f"{self.api_base_url}/bookings/search/{service}/"
        params = {
            'source': step.get('source'),
            'destination': step.get('destination'),
            'date': step.get('date'),
        }
        try:
            response = requests.get(api_url, headers=self.headers, params={k: v for k, v in params.items() if v is not None})
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            return {'error': f'API request failed for step {step}: {e}'}

    def _filter_results(self, results: list, step: dict):
        """
        Filters results for a single step based on constraints in that step. (No changes here)
        """
        price_lt = step.get('price_lt')
        if not price_lt or not isinstance(results, list):
            return results
        return [
            item for item in results
            if any(cls.get('price', float('inf')) < price_lt for cls in item.get('classes', []))
        ]

    def execute(self, query: str):
        """
        Main execution method: create a plan with Gemini and run it.
        """
        # Step 1: Get the plan from Gemini
        plan = self._create_plan_with_gemini(query)
        if 'error' in plan or not plan.get("steps"):
            return {'error': 'I could not create a valid plan for your request. Please try rephrasing.'}

        # Step 2: Execute each step in the plan
        plan_results = {}
        for i, step in enumerate(plan["steps"]):
            step_key = f"step_{i+1}_{step.get('service_type')}_{step.get('source')}_to_{step.get('destination')}"
            search_results = self._call_search_api(step)
            if 'error' in search_results:
                plan_results[step_key] = search_results
                continue
            final_results = self._filter_results(search_results, step)
            plan_results[step_key] = final_results
            
        return plan_results
    
