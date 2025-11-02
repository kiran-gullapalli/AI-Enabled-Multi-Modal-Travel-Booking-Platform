"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AuthSidebar } from "@/components/shared/auth-panel";
import { User, UserCheck, Briefcase, Users, LogOut, Menu, Bell, Github, Clock } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { getAuthFromStorage, clearAuthStorage } from "@/utils/authStorage";
import { API } from "@/app/api";

type AuthStored =
  | {
      token: string;
      user_type?: string;
      username?: string;
      email?: string;
    }
  | null;

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";

  // Payment timer state
  const [paymentTimeLeft, setPaymentTimeLeft] = useState<number>(600); // 10 minutes in seconds
  const [showPaymentExpiredModal, setShowPaymentExpiredModal] = useState(false);

  // Booking progress steps
  const bookingSteps = [
    { label: "Flight Selection", path: "/booking/flight" },
    { label: "Traveller Details", path: "/booking/review" },
    { label: "Seat Selection", path: "/booking/add-on" },
    { label: "Payment", path: "/booking/payment" },
  ];

  // Find current step index
  const currentBookingStep = bookingSteps.findIndex(step => pathname.startsWith(step.path));

  // Timer effect for payment page
  useEffect(() => {
    if (pathname === "/booking/payment") {
      // Reset timer when entering payment page
      setPaymentTimeLeft(600);
      
      const timer = setInterval(() => {
        setPaymentTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setShowPaymentExpiredModal(true);
            
            // Wait 30 seconds then redirect
            setTimeout(() => {
              router.push("/");
            }, 30000);
            
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [pathname, router]);

  // Booking progress bar component
  const BookingProgress = () => (
    <div className="hidden md:flex flex-1 justify-center items-center h-full">
      <div className="flex items-center gap-8 h-16 px-2">
        {bookingSteps.map((step, idx) => (
          <React.Fragment key={step.label}>
            <div className="flex flex-col items-center justify-center h-full">
              <div
                className={
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 " +
                  (idx < currentBookingStep
                    ? "bg-gradient-to-br from-blue-500 to-blue-400 text-white border-2 border-blue-400 shadow"
                    : idx === currentBookingStep
                    ? "bg-white text-blue-600 border-2 border-blue-400 shadow ring-2 ring-blue-200"
                    : "bg-slate-200 text-slate-400 border-2 border-slate-200")
                }
                style={{ fontWeight: 600, fontSize: 18 }}
              >
                {idx < currentBookingStep ? (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="10" cy="10" r="8" fill="white" />
                    <path d="M6 10.5L9 13.5L14 8.5" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  idx + 1
                )}
              </div>
              <span
                className={
                  "mt-2 text-sm font-medium transition-colors duration-300 " +
                  (idx < currentBookingStep
                    ? "text-blue-600"
                    : idx === currentBookingStep
                    ? "text-blue-700"
                    : "text-slate-400")
                }
                style={{ maxWidth: 110, textAlign: "center" }}
              >
                {step.label}
              </span>
            </div>
            {idx < bookingSteps.length - 1 && (
              <div className="flex items-center mx-2" style={{ alignSelf: "center" }}>
                <div
                  className={
                    "h-1 w-10 rounded-full transition-all duration-300 " +
                    (idx < currentBookingStep
                      ? "bg-blue-400"
                      : "bg-slate-200")
                  }
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );

  // Payment Timer Component
  const PaymentTimer = () => {
    const minutes = Math.floor(paymentTimeLeft / 60);
    const seconds = paymentTimeLeft % 60;
    const isLowTime = paymentTimeLeft < 120; // Less than 2 minutes

    return (
      <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${
        isLowTime ? 'bg-red-50 border-red-300 animate-pulse' : 'bg-blue-50 border-blue-300'
      }`}>
        <Clock className={`w-5 h-5 ${isLowTime ? 'text-red-600' : 'text-blue-600'}`} />
        <div className="flex flex-col">
          <span className="text-xs text-slate-600">Time Remaining</span>
          <span className={`text-lg font-bold ${isLowTime ? 'text-red-600' : 'text-blue-600'}`}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
        </div>
      </div>
    );
  };
  // Dummy notifications list
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notifications = [
    "Your booking #1234 is confirmed!",
    "Your itinerary has been updated.",
    "New offer: 10% off on next trip!"
  ];
  // ...existing code...

  const [authSidebarOpen, setAuthSidebarOpen] = useState(false);
  const [authSidebarInitialView, setAuthSidebarInitialView] = useState<"role" | "consumer" | "provider" | "admin" | "verify">("role");
  const [auth, setAuth] = useState<AuthStored>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const loginPromptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAuth(getAuthFromStorage());
    const onStorage = (e: StorageEvent) => e.key === "auth" && setAuth(getAuthFromStorage());
    const onAuthChanged = () => setAuth(getAuthFromStorage());
    window.addEventListener("storage", onStorage);
    window.addEventListener("authChanged", onAuthChanged as EventListener);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("authChanged", onAuthChanged as EventListener);
    };
  }, []);

  useEffect(() => {
    function handlePointer(e: PointerEvent) {
      if (!menuRef.current) return;
      if (e.target instanceof Node && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    if (menuOpen) document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [menuOpen]);

  useEffect(() => {
    function handlePointer(e: PointerEvent) {
      if (!loginPromptRef.current) return;
      if (e.target instanceof Node && !loginPromptRef.current.contains(e.target)) setLoginPromptOpen(false);
    }
    if (loginPromptOpen) document.addEventListener("pointerdown", handlePointer);
    return () => document.removeEventListener("pointerdown", handlePointer);
  }, [loginPromptOpen]);

  const handleLogout = async () => {
    try {
      const token = getAuthFromStorage()?.token;
      if (token) {
        try {
          await fetch(API.LOGOUT, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
          });
        } catch (err) {
          console.warn("Logout API failed:", err);
        }
      }

      clearAuthStorage();
      window.dispatchEvent(new Event("authChanged"));
      setAuth(null);
      setMenuOpen(false);
      router.push("/");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const isBooking = pathname.startsWith("/booking");

    const goToMyTripsOrPromptLogin = () => {
    if (auth) {
      // user logged in -> go to My Trips
      router.push("/userDetails/profile?tab=trips");
    } else {
      // not logged in -> show message
      // exact message requested:
      setLoginPromptOpen((s) => !s);
    }
  };

  /* ---------- SVG Nexa Logo (approximation of the provided image) ---------- */
  const NexaLogo = ({ className = "h-10 w-auto", alt = "Nexa logo" }: { className?: string; alt?: string }) => {
  // using public path
    return (
        <div className={className} style={{ display: "inline-block", lineHeight: 0, transform: "translateY(-20px) scale(0.6)", transformOrigin: "left center" }}>
            <Image
                src="/images/nexa.jpg"
                alt={alt}
                width={160}
                height={48}
                priority={true}
                quality={90}
                style={{ objectFit: "contain" }}
            />
        </div>
    );
};

  /* ---------- Small presentational components ---------- */
  const UserMenu = () => (
    <div className="relative" ref={menuRef}>
      <button
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((s) => !s)}
        className="flex items-center gap-3 px-3 py-2 rounded-full border border-slate-200 shadow-sm bg-white hover:shadow-md transition-shadow"
      >
        <div className="rounded-full bg-slate-100 w-8 h-8 flex items-center justify-center">
          <UserCheck size={16} className="text-slate-600" />
        </div>
        <div className="hidden sm:block text-sm text-slate-800 truncate max-w-[10rem]">{auth?.username ?? auth?.email ?? "Account"}</div>
          <ChevronDown size={16} className="text-slate-400" />
      </button>

      {menuOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-100 rounded-2xl shadow-lg p-3 z-50">
          <div className="flex flex-col gap-2">
            <Link href="/userDetails/profile?tab=profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
              <div className="w-9 h-9 rounded-md bg-slate-50 flex items-center justify-center">
                <User size={16} className="text-slate-600" />
              </div>
              <div className="text-sm">
                <div className="font-medium text-slate-800">My Profile</div>
                <div className="text-xs text-slate-400">View & edit profile</div>
              </div>
            </Link>

            <Link href="/userDetails/profile?tab=trips" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
              <div className="w-9 h-9 rounded-md bg-slate-50 flex items-center justify-center">
                <Briefcase size={16} className="text-slate-600" />
              </div>
              <div className="text-sm">
                <div className="font-medium text-slate-800">My Trips</div>
                <div className="text-xs text-slate-400">View & manage bookings</div>
              </div>
            </Link>

            <Link href="/userDetails/profile?tab=travellers" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50">
              <div className="w-9 h-9 rounded-md bg-slate-50 flex items-center justify-center">
                <Users size={16} className="text-slate-600" />
              </div>
              <div className="text-sm">
                <div className="font-medium text-slate-800">My Travellers</div>
                <div className="text-xs text-slate-400">Saved travellers</div>
              </div>
            </Link>

            <div className="border-t border-slate-100 my-1" />

            <button onClick={handleLogout} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 w-full text-left">
              <div className="w-9 h-9 rounded-md bg-slate-50 flex items-center justify-center">
                <LogOut size={16} className="text-slate-600" />
              </div>
              <div className="text-sm font-medium text-slate-800">Log out</div>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <header className="w-full sticky top-0 z-40 bg-white border-b border-slate-100">
        <div className="flex items-center h-20 px-6">
          <div className="flex items-center gap-6">
            <Link href="/" aria-label="Nexa - Home" className="flex items-center ml-15">
              <NexaLogo className="h-10 w-auto" />
            </Link>
          </div>
          {/* Center section: Booking progress bar if on booking page, else empty flex-grow */}
          <div className="flex-1 flex justify-center items-center gap-6">
            {pathname.startsWith("/booking/") && <BookingProgress />}
            {pathname === "/booking/payment" && <PaymentTimer />}
          </div>
          {/* Right section: Always right-aligned */}
          <div className="flex items-center gap-3 justify-end" style={{ minWidth: 0 }}>
            {/* About Us -> external GitHub, rendered as a button for consistency */}
            <button
              type="button"
              onClick={() => window.open("https://github.com/CS455-Software-Engineering/cs455-project-arcade-nation", "_blank", "noopener,noreferrer")}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-md hover:bg-slate-50 transition-colors text-sm text-slate-700 border border-transparent"
              title="About Us - GitHub"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 bg-white/80 text-slate-700">
                <Github size={18} />
              </span>
              <span className="hidden sm:inline">About Us</span>
            </button>
            {/* Bookings -> conditional behaviour (hidden on /booking/ pages) */}
            {!isBooking && (
              <div className="relative" ref={loginPromptRef}>
                <button
                  onClick={goToMyTripsOrPromptLogin}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-md hover:bg-slate-50 transition-colors text-sm text-slate-700 border border-transparent"
                  title="Bookings"
                >
                  <Briefcase size={16} />
                  <span className="hidden sm:inline">Bookings</span>
                </button>
                {loginPromptOpen && !auth && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-lg p-3 z-50 flex items-center justify-between">
                    <div className="text-sm text-slate-700">Login to track your bookings</div>
                    <Button
                      variant="outline"
                      className="border-blue-500 text-blue-600 hover:bg-blue-50 ml-4"
                      onClick={() => {
                        setLoginPromptOpen(false);
                        setAuthSidebarInitialView("consumer");
                        setAuthSidebarOpen(true);
                      }}
                    >
                      Log in
                    </Button>
                  </div>
                )}
              </div>
            )}
            {auth && (
              <div className="relative">
                <button
                  aria-label="alerts"
                  title="Notifications"
                  className="relative inline-flex items-center justify-center p-2 rounded-md hover:bg-slate-50"
                  onClick={() => setNotificationsOpen((s) => !s)}
                >
                  <Bell size={18} />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs rounded-full bg-rose-500 text-white">
                      {notifications.length}
                    </span>
                  )}
                </button>
                {notificationsOpen && (
                  <div
                    className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-2xl z-50"
                    style={{ transform: 'translateX(120px)', transition: 'transform 0.2s cubic-bezier(.4,2,.3,1)' }}
                  >
                    <div className="px-5 pt-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-lg">Notifications</span>
                      <span className="text-xs text-slate-400">{notifications.length} new</span>
                    </div>
                    <div className="py-3 px-5">
                      {notifications.length === 0 ? (
                        <div className="text-sm text-slate-500 text-center">No notifications</div>
                      ) : (
                        <ul className="space-y-3">
                          {notifications.map((note, idx) => (
                            <li key={idx} className="flex items-start gap-2 bg-gradient-to-r from-blue-50 to-white rounded-xl p-3 shadow-sm hover:bg-blue-100 transition-colors">
                              <span className="mt-1 text-blue-400">
                                <Bell size={16} />
                              </span>
                              <span className="text-sm text-slate-700 leading-relaxed">{note}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            {!auth ? (
              <Button
                variant="outline"
                onClick={() => setAuthSidebarOpen(true)}
                className="inline-flex items-center gap-2 border-red-500 text-red-600 hover:bg-red-50"
              >
                <User size={16} />
                Log in / Sign up
              </Button>
            ) : (
              <UserMenu />
            )}
            <div className="sm:hidden">
              <button
                onClick={() => (!auth ? setAuthSidebarOpen(true) : setMenuOpen((s) => !s))}
                aria-label="open menu"
                className="inline-flex items-center justify-center p-2 rounded-md border border-slate-100 bg-white shadow-sm"
              >
                <Menu size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Render AuthSidebar in a top-level fixed container so it appears above the navbar and any backdrop-blur stacking contexts. */}
      {authSidebarOpen && (
        <div className="fixed inset-0 z-[9999] pointer-events-auto">
          <AuthSidebar
            isOpen={authSidebarOpen}
            onClose={() => {
              setAuthSidebarOpen(false);
              setAuthSidebarInitialView("role");
            }}
            initialView={authSidebarInitialView}
          />
        </div>
      )}

      {/* Payment Expired Modal */}
      {showPaymentExpiredModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 animate-in fade-in zoom-in duration-300">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
                <Clock className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Payment Time Expired
              </h3>
              <p className="text-gray-600 mb-6">
                Your booking session has expired. The payment was not completed within the allowed time.
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-6">
                <Clock className="w-4 h-4" />
                <span>Redirecting to home page in a moment...</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-red-500 to-red-600 animate-[width-decrease_30s_linear]"
                  style={{
                    animation: 'width-decrease 30s linear forwards'
                  }}
                />
              </div>
            </div>
          </div>
          <style jsx>{`
            @keyframes width-decrease {
              from {
                width: 100%;
              }
              to {
                width: 0%;
              }
            }
          `}</style>
        </div>
      )}
    </>
  );
}
