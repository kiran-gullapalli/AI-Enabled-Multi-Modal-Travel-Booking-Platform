from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from .models import OTPVerification, Session
import datetime

User = get_user_model()


class AuthenticationTests(TestCase):
    def setUp(self):
        """Set up test client and base data"""
        self.client = APIClient()
        self.test_user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'TestPassword123',
            'user_type': 'customer'
        }
    
    def tearDown(self):
        """Clean up after each test"""
        User.objects.all().delete()
        OTPVerification.objects.all().delete()
        Session.objects.all().delete()


class RegistrationTests(AuthenticationTests):
    def test_successful_registration(self):
        """Test successful user registration"""
        response = self.client.post('/api/auth/register/', self.test_user_data)
        self.assertEqual(response.status_code, 200)
        self.assertIn('message', response.data)
        self.assertTrue(User.objects.filter(email=self.test_user_data['email']).exists())
        
        # Verify OTP was created
        user = User.objects.get(email=self.test_user_data['email'])
        self.assertTrue(OTPVerification.objects.filter(user=user, otp_type='registration').exists())
    
    def test_registration_missing_fields(self):
        """Test registration with missing required fields"""
        incomplete_data = {'username': 'testuser', 'email': 'test@example.com'}
        response = self.client.post('/api/auth/register/', incomplete_data)
        self.assertEqual(response.status_code, 400)
        self.assertIn('error', response.data)
    
    def test_registration_duplicate_username(self):
        """Test registration with existing username"""
        User.objects.create_user(**self.test_user_data)
        response = self.client.post('/api/auth/register/', self.test_user_data)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['error'], 'Username already exists')
    
    def test_registration_duplicate_email(self):
        """Test registration with existing email"""
        User.objects.create_user(**self.test_user_data)
        new_data = self.test_user_data.copy()
        new_data['username'] = 'differentuser'
        response = self.client.post('/api/auth/register/', new_data)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['error'], 'Email already exists')
    
    def test_registration_weak_password(self):
        """Test registration with weak password"""
        weak_data = self.test_user_data.copy()
        weak_data['password'] = 'short'
        response = self.client.post('/api/auth/register/', weak_data)
        self.assertEqual(response.status_code, 400)
        self.assertIn('Password must be at least 8 characters', response.data['error'])


class OTPVerificationTests(AuthenticationTests):
    def setUp(self):
        super().setUp()
        self.user = User.objects.create_user(**self.test_user_data)
        self.otp = OTPVerification.objects.create(
            user=self.user,
            otp_code='123456',
            otp_type='registration',
            expires_at=timezone.now() + datetime.timedelta(minutes=10)
        )
    
    def test_successful_otp_verification(self):
        """Test successful OTP verification"""
        data = {'email': self.test_user_data['email'], 'otp': '123456'}
        response = self.client.post('/api/auth/verify-otp/', data)
        self.assertEqual(response.status_code, 200)
        
        # Check user is verified
        self.user.refresh_from_db()
        self.assertTrue(self.user.is_verified)
        
        # Check OTP is marked as used
        self.otp.refresh_from_db()
        self.assertTrue(self.otp.is_used)
    
    def test_otp_verification_invalid_code(self):
        """Test OTP verification with invalid code"""
        data = {'email': self.test_user_data['email'], 'otp': '999999'}
        response = self.client.post('/api/auth/verify-otp/', data)
        self.assertEqual(response.status_code, 400)
    
    def test_otp_verification_expired(self):
        """Test OTP verification with expired OTP"""
        self.otp.expires_at = timezone.now() - datetime.timedelta(minutes=1)
        self.otp.save()
        
        data = {'email': self.test_user_data['email'], 'otp': '123456'}
        response = self.client.post('/api/auth/verify-otp/', data)
        self.assertEqual(response.status_code, 400)
        self.assertIn('expired', response.data['error'].lower())
    
    def test_otp_verification_missing_fields(self):
        """Test OTP verification with missing fields"""
        response = self.client.post('/api/auth/verify-otp/', {'email': self.test_user_data['email']})
        self.assertEqual(response.status_code, 400)
    
    def test_resend_otp(self):
        """Test resending OTP"""
        data = {'email': self.test_user_data['email'], 'otp_type': 'registration'}
        response = self.client.post('/api/auth/resend-otp/', data)
        self.assertEqual(response.status_code, 200)
        
        # Check old OTP is marked as used
        self.otp.refresh_from_db()
        self.assertTrue(self.otp.is_used)
        
        # Check new OTP exists
        new_otp_count = OTPVerification.objects.filter(
            user=self.user, 
            otp_type='registration',
            is_used=False
        ).count()
        self.assertEqual(new_otp_count, 1)


class LoginTests(AuthenticationTests):
    def setUp(self):
        super().setUp()
        self.user = User.objects.create_user(**self.test_user_data)
        self.user.is_verified = True
        self.user.save()
    
    def test_successful_login(self):
        """Test successful login"""
        login_data = {
            'email': self.test_user_data['email'],
            'password': self.test_user_data['password']
        }
        response = self.client.post('/api/auth/login/', login_data)
        self.assertEqual(response.status_code, 200)
        self.assertIn('token', response.data)
        self.assertIn('user_type', response.data)
        
        # Verify session was created
        self.assertTrue(Session.objects.filter(user=self.user, is_active=True).exists())
    
    def test_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        login_data = {
            'email': self.test_user_data['email'],
            'password': 'WrongPassword123'
        }
        response = self.client.post('/api/auth/login/', login_data)
        self.assertEqual(response.status_code, 401)
        self.assertIn('Invalid credentials', response.data['error'])
    
    def test_login_unverified_user(self):
        """Test login with unverified user"""
        self.user.is_verified = False
        self.user.save()
        
        login_data = {
            'email': self.test_user_data['email'],
            'password': self.test_user_data['password']
        }
        response = self.client.post('/api/auth/login/', login_data)
        self.assertEqual(response.status_code, 401)
        self.assertIn('not verified', response.data['error'].lower())
    
    def test_login_nonexistent_user(self):
        """Test login with non-existent user"""
        login_data = {
            'email': 'nonexistent@example.com',
            'password': 'SomePassword123'
        }
        response = self.client.post('/api/auth/login/', login_data)
        self.assertEqual(response.status_code, 401)
    
    def test_login_missing_fields(self):
        """Test login with missing fields"""
        response = self.client.post('/api/auth/login/', {'email': self.test_user_data['email']})
        self.assertEqual(response.status_code, 400)


class LogoutTests(AuthenticationTests):
    def setUp(self):
        super().setUp()
        self.user = User.objects.create_user(**self.test_user_data)
        self.user.is_verified = True
        self.user.save()
        
        # Create a session
        self.session = Session.objects.create(
            user=self.user,
            session_token='test_token_12345',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
    
    def test_successful_logout(self):
        """Test successful logout"""
        response = self.client.post('/api/auth/logout/', {'token': self.session.session_token})
        self.assertEqual(response.status_code, 200)
        
        # Verify session is inactive
        self.session.refresh_from_db()
        self.assertFalse(self.session.is_active)
    
    def test_logout_invalid_token(self):
        """Test logout with invalid token"""
        response = self.client.post('/api/auth/logout/', {'token': 'invalid_token'})
        self.assertEqual(response.status_code, 400)
    
    def test_logout_all_sessions(self):
        """Test logout from all sessions"""
        # Create multiple sessions
        Session.objects.create(
            user=self.user,
            session_token='token2',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
        Session.objects.create(
            user=self.user,
            session_token='token3',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
        
        response = self.client.post('/api/auth/logout-all/', {'token': self.session.session_token})
        self.assertEqual(response.status_code, 200)
        
        # Verify all sessions are inactive
        active_count = Session.objects.filter(user=self.user, is_active=True).count()
        self.assertEqual(active_count, 0)


class ForgotPasswordTests(AuthenticationTests):
    def setUp(self):
        super().setUp()
        self.user = User.objects.create_user(**self.test_user_data)
        self.user.is_verified = True
        self.user.save()
    
    def test_forgot_password_success(self):
        """Test forgot password request"""
        response = self.client.post('/api/auth/forgot-password/', {'email': self.test_user_data['email']})
        self.assertEqual(response.status_code, 200)
        
        # Verify OTP was created
        otp_exists = OTPVerification.objects.filter(
            user=self.user,
            otp_type='password_reset',
            is_used=False
        ).exists()
        self.assertTrue(otp_exists)
    
    def test_forgot_password_nonexistent_email(self):
        """Test forgot password with non-existent email (should not reveal)"""
        response = self.client.post('/api/auth/forgot-password/', {'email': 'nonexistent@example.com'})
        self.assertEqual(response.status_code, 200)
        self.assertIn('message', response.data)
    
    def test_reset_password_success(self):
        """Test successful password reset"""
        # Create password reset OTP
        otp = OTPVerification.objects.create(
            user=self.user,
            otp_code='123456',
            otp_type='password_reset',
            expires_at=timezone.now() + datetime.timedelta(minutes=10)
        )
        
        # Create a session that should be invalidated
        Session.objects.create(
            user=self.user,
            session_token='old_session',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
        
        reset_data = {
            'email': self.test_user_data['email'],
            'otp': '123456',
            'new_password': 'NewPassword456'
        }
        response = self.client.post('/api/auth/reset-password/', reset_data)
        self.assertEqual(response.status_code, 200)
        
        # Verify password was changed
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('NewPassword456'))
        
        # Verify OTP is used
        otp.refresh_from_db()
        self.assertTrue(otp.is_used)
        
        # Verify old sessions are invalidated
        active_sessions = Session.objects.filter(user=self.user, is_active=True).count()
        self.assertEqual(active_sessions, 0)
    
    def test_reset_password_invalid_otp(self):
        """Test password reset with invalid OTP"""
        reset_data = {
            'email': self.test_user_data['email'],
            'otp': '999999',
            'new_password': 'NewPassword456'
        }
        response = self.client.post('/api/auth/reset-password/', reset_data)
        self.assertEqual(response.status_code, 400)
    
    def test_reset_password_weak_password(self):
        """Test password reset with weak password"""
        OTPVerification.objects.create(
            user=self.user,
            otp_code='123456',
            otp_type='password_reset',
            expires_at=timezone.now() + datetime.timedelta(minutes=10)
        )
        
        reset_data = {
            'email': self.test_user_data['email'],
            'otp': '123456',
            'new_password': 'short'
        }
        response = self.client.post('/api/auth/reset-password/', reset_data)
        self.assertEqual(response.status_code, 400)


class ChangePasswordTests(AuthenticationTests):
    def setUp(self):
        super().setUp()
        self.user = User.objects.create_user(**self.test_user_data)
        self.user.is_verified = True
        self.user.save()
        
        self.session = Session.objects.create(
            user=self.user,
            session_token='test_token',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
    
    def test_change_password_success(self):
        """Test successful password change"""
        # Create another session that should be invalidated
        Session.objects.create(
            user=self.user,
            session_token='other_session',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
        
        change_data = {
            'token': self.session.session_token,
            'old_password': self.test_user_data['password'],
            'new_password': 'NewSecurePass123'
        }
        response = self.client.post('/api/auth/change-password/', change_data)
        self.assertEqual(response.status_code, 200)
        
        # Verify password was changed
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('NewSecurePass123'))
        
        # Verify current session is still active
        self.session.refresh_from_db()
        self.assertTrue(self.session.is_active)
        
        # Verify other sessions are invalidated
        other_sessions = Session.objects.filter(
            user=self.user, 
            is_active=True
        ).exclude(session_token=self.session.session_token).count()
        self.assertEqual(other_sessions, 0)
    
    def test_change_password_wrong_old_password(self):
        """Test password change with wrong old password"""
        change_data = {
            'token': self.session.session_token,
            'old_password': 'WrongPassword123',
            'new_password': 'NewSecurePass123'
        }
        response = self.client.post('/api/auth/change-password/', change_data)
        self.assertEqual(response.status_code, 401)
    
    def test_change_password_same_password(self):
        """Test password change with same password"""
        change_data = {
            'token': self.session.session_token,
            'old_password': self.test_user_data['password'],
            'new_password': self.test_user_data['password']
        }
        response = self.client.post('/api/auth/change-password/', change_data)
        self.assertEqual(response.status_code, 400)
    
    def test_change_password_invalid_token(self):
        """Test password change with invalid token"""
        change_data = {
            'token': 'invalid_token',
            'old_password': self.test_user_data['password'],
            'new_password': 'NewSecurePass123'
        }
        response = self.client.post('/api/auth/change-password/', change_data)
        self.assertEqual(response.status_code, 401)


class ValidationTests(AuthenticationTests):
    def setUp(self):
        super().setUp()
        self.user = User.objects.create_user(**self.test_user_data)
    
    def test_check_username_exists(self):
        """Test checking if username exists"""
        response = self.client.post('/api/auth/check-username/', {'username': 'testuser'})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['exists'])
        self.assertFalse(response.data['available'])
    
    def test_check_username_available(self):
        """Test checking if username is available"""
        response = self.client.post('/api/auth/check-username/', {'username': 'availableuser'})
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data['exists'])
        self.assertTrue(response.data['available'])
    
    def test_check_email_exists(self):
        """Test checking if email exists"""
        response = self.client.post('/api/auth/check-email/', {'email': 'test@example.com'})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['exists'])
    
    def test_check_email_available(self):
        """Test checking if email is available"""
        response = self.client.post('/api/auth/check-email/', {'email': 'available@example.com'})
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data['exists'])
    
    def test_verify_token_valid(self):
        """Test verifying a valid token"""
        session = Session.objects.create(
            user=self.user,
            session_token='valid_token',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
        
        response = self.client.post('/api/auth/verify-token/', {'token': 'valid_token'})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data['valid'])
        self.assertIn('user', response.data)
    
    def test_verify_token_invalid(self):
        """Test verifying an invalid token"""
        response = self.client.post('/api/auth/verify-token/', {'token': 'invalid_token'})
        self.assertEqual(response.status_code, 401)
        self.assertFalse(response.data['valid'])
    
    def test_verify_token_expired(self):
        """Test verifying an expired token"""
        Session.objects.create(
            user=self.user,
            session_token='expired_token',
            expires_at=timezone.now() - datetime.timedelta(days=1)
        )
        
        response = self.client.post('/api/auth/verify-token/', {'token': 'expired_token'})
        self.assertEqual(response.status_code, 401)


class SessionManagementTests(AuthenticationTests):
    def setUp(self):
        super().setUp()
        self.user = User.objects.create_user(**self.test_user_data)
        self.user.is_verified = True
        self.user.save()
        
        # Create multiple sessions
        self.session1 = Session.objects.create(
            user=self.user,
            session_token='token1',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
        self.session2 = Session.objects.create(
            user=self.user,
            session_token='token2',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
    
    def test_check_active_sessions(self):
        """Test checking active sessions"""
        response = self.client.post('/api/auth/active-sessions/', {'token': self.session1.session_token})
        self.assertEqual(response.status_code, 200)
        self.assertIn('active_sessions', response.data)
        self.assertEqual(response.data['total_count'], 2)
    
    def test_delete_specific_session(self):
        """Test deleting a specific session"""
        delete_data = {
            'token': self.session1.session_token,
            'session_token': self.session2.session_token
        }
        response = self.client.post('/api/auth/delete-session/', delete_data)
        self.assertEqual(response.status_code, 200)
        
        # Verify session2 is deleted
        self.session2.refresh_from_db()
        self.assertFalse(self.session2.is_active)
        
        # Verify session1 is still active
        self.session1.refresh_from_db()
        self.assertTrue(self.session1.is_active)
    
    def test_delete_session_not_found(self):
        """Test deleting a non-existent session"""
        delete_data = {
            'token': self.session1.session_token,
            'session_token': 'nonexistent_token'
        }
        response = self.client.post('/api/auth/delete-session/', delete_data)
        self.assertEqual(response.status_code, 404)


class ProfileTests(AuthenticationTests):
    def setUp(self):
        super().setUp()
        self.user = User.objects.create_user(**self.test_user_data)
        self.user.is_verified = True
        self.user.save()
        
        self.session = Session.objects.create(
            user=self.user,
            session_token='profile_token',
            expires_at=timezone.now() + datetime.timedelta(days=7)
        )
    
    def test_get_profile_success(self):
        """Test getting user profile"""
        response = self.client.post('/api/auth/profile/', {'token': self.session.session_token})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['username'], self.test_user_data['username'])
        self.assertEqual(response.data['email'], self.test_user_data['email'])
        self.assertIn('user_type', response.data)
    
    def test_get_profile_invalid_token(self):
        """Test getting profile with invalid token"""
        response = self.client.post('/api/auth/profile/', {'token': 'invalid_token'})
        self.assertEqual(response.status_code, 401)
    
    def test_update_profile_username(self):
        """Test updating username"""
        update_data = {
            'token': self.session.session_token,
            'username': 'newusername'
        }
        response = self.client.post('/api/auth/update-profile/', update_data)
        self.assertEqual(response.status_code, 200)
        
        # Verify username was updated
        self.user.refresh_from_db()
        self.assertEqual(self.user.username, 'newusername')
    
    def test_update_profile_email(self):
        """Test updating email (requires re-verification)"""
        update_data = {
            'token': self.session.session_token,
            'email': 'newemail@example.com'
        }
        response = self.client.post('/api/auth/update-profile/', update_data)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('verification_required', False))
        
        # Verify email was updated
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, 'newemail@example.com')
        self.assertFalse(self.user.is_verified)
        
        # Verify OTP was created
        otp_exists = OTPVerification.objects.filter(
            user=self.user,
            otp_type='registration',
            is_used=False
        ).exists()
        self.assertTrue(otp_exists)
    
    def test_update_profile_duplicate_username(self):
        """Test updating to an existing username"""
        # Create another user
        User.objects.create_user(
            username='existinguser',
            email='existing@example.com',
            password='Password123'
        )
        
        update_data = {
            'token': self.session.session_token,
            'username': 'existinguser'
        }
        response = self.client.post('/api/auth/update-profile/', update_data)
        self.assertEqual(response.status_code, 400)
        self.assertIn('already exists', response.data['error'])


class EdgeCaseTests(AuthenticationTests):
    def test_expired_session_cleanup(self):
        """Test that expired sessions don't validate"""
        user = User.objects.create_user(**self.test_user_data)
        expired_session = Session.objects.create(
            user=user,
            session_token='expired_token',
            expires_at=timezone.now() - datetime.timedelta(days=1),
            is_active=True
        )
        
        response = self.client.post('/api/auth/verify-token/', {'token': 'expired_token'})
        self.assertEqual(response.status_code, 401)
    
    def test_multiple_concurrent_sessions(self):
        """Test multiple concurrent sessions for same user"""
        user = User.objects.create_user(**self.test_user_data)
        user.is_verified = True
        user.save()
        
        # Login multiple times
        login_data = {
            'email': self.test_user_data['email'],
            'password': self.test_user_data['password']
        }
        
        tokens = []
        for _ in range(3):
            response = self.client.post('/api/auth/login/', login_data)
            tokens.append(response.data['token'])
        
        # All sessions should be active
        active_count = Session.objects.filter(user=user, is_active=True).count()
        self.assertEqual(active_count, 3)
        
        # Each token should be unique
        self.assertEqual(len(tokens), len(set(tokens)))
    
    def test_otp_reuse_prevention(self):
        """Test that used OTP cannot be reused"""
        user = User.objects.create_user(**self.test_user_data)
        otp = OTPVerification.objects.create(
            user=user,
            otp_code='123456',
            otp_type='registration',
            expires_at=timezone.now() + datetime.timedelta(minutes=10)
        )
        
        # Use the OTP
        data = {'email': self.test_user_data['email'], 'otp': '123456'}
        response = self.client.post('/api/auth/verify-otp/', data)
        self.assertEqual(response.status_code, 200)
        
        # Try to reuse the same OTP
        response = self.client.post('/api/auth/verify-otp/', data)
        self.assertEqual(response.status_code, 400)


# Run tests with: python manage.py test your_app_name.tests