"use client";

import React, { useState, useEffect } from "react";
import {
  Save,
  Package,
  Bell,
  CheckCircle,
  AlertCircle,
  X,
  Laptop,
  Smartphone,
  MonitorSmartphone,
  Wifi,
  Shield,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import { getAuthFromStorage } from "@/utils/authStorage";
import { ElegantAlert } from "@/components/ui/elegant-alert";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

interface ProfilePageProps {
  theme: any;
  isDarkMode: boolean;
  username: string;
  profileData: any;
  setProfileData: (data: any) => void;
  passwordData: any;
  setPasswordData: (data: any) => void;
  passwordAlert: any;
  setPasswordAlert: (alert: any) => void;
  handlePasswordChange: () => void;
}

export default function ProfilePage({
  theme,
  isDarkMode,
  username,
  profileData,
  setProfileData,
  passwordData,
  setPasswordData,
  passwordAlert,
  setPasswordAlert,
  handlePasswordChange,
}: ProfilePageProps) {
  const [activeTab, setActiveTab] =
    useState<"company" | "notifications" | "devices">("company");
  const [showResetModal, setShowResetModal] = useState(false);

  const devices = [
    {
      id: "d1",
      name: "MacBook Pro",
      type: "laptop",
      location: "Bengaluru, IN",
      lastActive: "Oct 18, 2025 · 11:42",
      current: true,
    },
    {
      id: "d2",
      name: "iPhone 14 Pro",
      type: "phone",
      location: "Bengaluru, IN",
      lastActive: "Oct 16, 2025 · 22:10",
      current: false,
    },
    {
      id: "d3",
      name: "Office Desktop",
      type: "desktop",
      location: "New Delhi, IN",
      lastActive: "Oct 12, 2025 · 09:05",
      current: false,
    },
  ];

  // Light/Dark tokens
  const pageBg = isDarkMode
    ? "bg-slate-950"
    : "bg-gradient-to-b from-slate-50 to-white";
  const cardBg = isDarkMode ? "bg-slate-900/80" : "bg-white";
  const border = isDarkMode ? "border-slate-800" : "border-slate-200";
  const textPrimary = isDarkMode ? "text-slate-100" : "text-slate-900";
  const textSecondary = isDarkMode ? "text-slate-400" : "text-slate-600";
  const softBg = isDarkMode ? "bg-slate-800/60" : "bg-slate-50";
  const inputBg = isDarkMode ? "bg-slate-800" : "bg-slate-50";
  const inputBorder = isDarkMode ? "border-slate-700" : "border-slate-200";
  const pillActive = isDarkMode
    ? "bg-gradient-to-r from-sky-700 to-indigo-700 text-white"
    : "bg-gradient-to-r from-slate-700 to-slate-600 text-white";

  return (
    <div className={`relative min-h-[100dvh] ${pageBg}`}>
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-4">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className={`text-3xl font-semibold tracking-tight ${textPrimary}`}>
              My Profile
            </h1>
            <p className={`mt-1 text-sm ${textSecondary}`}>
              Manage your provider identity, notifications and sessions.
            </p>
          </div>
          <div
            className={`flex items-center gap-2 rounded-full border ${border} ${cardBg} px-3 py-1 shadow-sm`}
          >
            <Shield className="h-4 w-4 text-emerald-500" />
            <span className={`text-xs ${textSecondary}`}>Protected</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* Sidebar */}
          <aside
            className={`lg:col-span-1 rounded-2xl ${cardBg} border ${border} shadow-sm overflow-hidden`}
          >
            <div className="p-6 pb-4">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-400 to-blue-600 text-xl font-bold text-white ring-4 ring-white/10">
                  {username.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className={`text-lg font-semibold ${textPrimary}`}>
                    {username}
                  </div>
                  <div className={`text-sm ${textSecondary}`}>Premium Provider</div>
                </div>
              </div>
            </div>
            <div
              className={`h-px ${isDarkMode ? "bg-slate-700" : "bg-slate-200"} mx-4`}
            />

            <nav className="p-4">
              <div className="space-y-2">
                {[
                  { id: "company", label: "My Profile", icon: Package },
                  { id: "notifications", label: "Notifications", icon: Bell },
                  { id: "devices", label: "Logged-in Devices", icon: MonitorSmartphone },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
                      activeTab === tab.id
                        ? `${pillActive} shadow`
                        : `${textPrimary} hover:${softBg}`
                    }`}
                  >
                    <tab.icon
                      className={`h-5 w-5 ${
                        isDarkMode ? "text-slate-200" : "text-slate-700"
                      }`}
                    />
                    <span
                      className={`font-medium ${
                        activeTab === tab.id ? "text-white" : textPrimary
                      }`}
                    >
                      {tab.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Bottom: Reset Password (opens modal) */}
              <div
                className={`mt-6 pt-6 ${
                  isDarkMode ? "border-t border-slate-700" : "border-t border-slate-200"
                }`}
              >
                <button
                  onClick={() => setShowResetModal(true)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left ${softBg} hover:opacity-90 transition`}
                >
                  <KeyRound
                    className={`h-5 w-5 ${
                      isDarkMode ? "text-slate-200" : "text-slate-700"
                    }`}
                  />
                  <span className={`font-medium ${textPrimary}`}>Reset Password</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Main content */}
          <section
            className={`lg:col-span-3 rounded-2xl ${cardBg} border ${border} shadow-sm overflow-hidden`}
          >
            <div className="p-6">
              {/* COMPANY */}
              {activeTab === "company" && (
                <div className="space-y-6">
                  <div
                    className={`rounded-xl border ${border} ${softBg} p-4 flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-sky-600 via-sky-500 to-indigo-600 text-sm font-bold text-white">
                        {username.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className={`${textPrimary} font-medium`}>
                          {profileData.company_name || "Company Name"}
                        </div>
                        <div className={`text-xs ${textSecondary}`}>
                          Primary identity used on invoices and listings
                        </div>
                      </div>
                    </div>
                    <div
                      className={`select-none inline-flex items-center gap-2 rounded-full border-2 px-3 py-1 text-xs font-semibold tracking-wider ${
                        profileData.verified
                          ? "border-emerald-400 text-emerald-400"
                          : "border-amber-400 text-amber-400"
                      }`}
                      style={{ transform: "rotate(-1.5deg)" }}
                    >
                      {profileData.verified ? (
                        <>
                          <CheckCircle className="h-4 w-4" /> APPROVED
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4" /> PENDING REVIEW
                        </>
                      )}
                    </div>
                  </div>

                  <div className={`rounded-2xl ${cardBg} border ${border} p-6`}>
                    <div className="mb-4">
                      <h3 className={`text-base font-semibold ${textPrimary}`}>
                        Business Profile
                      </h3>
                      <p className={`text-sm ${textSecondary}`}>
                        Keep these accurate to avoid payout or compliance delays.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label
                          className={`mb-1 block text-xs font-medium ${textSecondary}`}
                        >
                          Company Name
                        </label>
                        <input
                          type="text"
                          value={profileData.company_name}
                          onChange={(e) =>
                            setProfileData({
                              ...profileData,
                              company_name: e.target.value,
                            })
                          }
                          className={`w-full rounded-lg border ${inputBorder} ${inputBg} px-4 py-2 ${textPrimary} focus:outline-none focus:ring-2 focus:ring-sky-500/30`}
                        />
                      </div>
                      <div>
                        <label
                          className={`mb-1 block text-xs font-medium ${textSecondary}`}
                        >
                          License Number
                        </label>
                        <input
                          type="text"
                          value={profileData.license_info}
                          onChange={(e) =>
                            setProfileData({
                              ...profileData,
                              license_info: e.target.value,
                            })
                          }
                          className={`w-full rounded-lg border ${inputBorder} ${inputBg} px-4 py-2 ${textPrimary} focus:outline-none focus:ring-2 focus:ring-sky-500/30`}
                        />
                      </div>
                      <div>
                        <label
                          className={`mb-1 block text-xs font-medium ${textSecondary}`}
                        >
                          Contact Email
                        </label>
                        <input
                          type="email"
                          value={profileData.email}
                          onChange={(e) =>
                            setProfileData({ ...profileData, email: e.target.value })
                          }
                          className={`w-full rounded-lg border ${inputBorder} ${inputBg} px-4 py-2 ${textPrimary} focus:outline-none focus:ring-2 focus:ring-sky-500/30`}
                        />
                      </div>
                      <div>
                        <label
                          className={`mb-1 block text-xs font-medium ${textSecondary}`}
                        >
                          Contact Number
                        </label>
                        <div className="flex gap-2">
                          <span
                            className={`inline-flex items-center rounded-lg px-3 text-sm font-medium ${softBg} border ${border} ${textPrimary}`}
                          >
                            +91
                          </span>
                          <input
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={profileData.contact_number}
                            onChange={(e) => {
                              const onlyDigits = e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 10);
                              setProfileData({
                                ...profileData,
                                contact_number: onlyDigits,
                              });
                            }}
                            placeholder="10-digit mobile number"
                            className={`w-full rounded-lg border ${inputBorder} ${inputBg} px-4 py-2 ${textPrimary} focus:outline-none focus:ring-2 focus:ring-sky-500/30`}
                          />
                        </div>
                        <p className={`mt-1 text-[11px] ${textSecondary}`}>
                          India numbers only. Enter 10 digits.
                        </p>
                      </div>
                    </div>

                    <div className="pt-4">
                      <button
                        className={`inline-flex items-center gap-2 rounded-lg ${
                          isDarkMode
                            ? "bg-slate-200 text-slate-900 hover:bg-slate-300"
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        } px-5 py-2.5 shadow`}
                      >
                        <Save className="h-4 w-4" /> Save Changes
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTIFICATIONS */}
              {activeTab === "notifications" && (
                <div className="space-y-4">
                  {[
                    {
                      title: "Booking Notifications",
                      description: "Get notified about new bookings",
                      enabled: true,
                    },
                    {
                      title: "Payment Updates",
                      description: "Receive updates about payments and settlements",
                      enabled: true,
                    },
                    {
                      title: "Review Alerts",
                      description: "Get notified when customers leave reviews",
                      enabled: true,
                    },
                    {
                      title: "System Updates",
                      description:
                        "Important platform updates and announcements",
                      enabled: false,
                    },
                    {
                      title: "Marketing Emails",
                      description: "Tips, news, and promotional content",
                      enabled: false,
                    },
                  ].map((pref) => (
                    <div
                      key={pref.title}
                      className={`flex items-center justify-between rounded-xl ${softBg} border ${border} p-4`}
                    >
                      <div>
                        <div className={`${textPrimary} font-medium`}>
                          {pref.title}
                        </div>
                        <div className={`text-sm ${textSecondary}`}>
                          {pref.description}
                        </div>
                      </div>
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input
                          type="checkbox"
                          defaultChecked={pref.enabled}
                          className="peer sr-only"
                        />
                        <div
                          className={`h-6 w-11 rounded-full ${
                            isDarkMode ? "bg-slate-600" : "bg-slate-300"
                          } peer-checked:${
                            isDarkMode ? "bg-slate-200" : "bg-slate-900"
                          } after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-full`}
                        />
                      </label>
                    </div>
                  ))}
                </div>
              )}

              {/* DEVICES */}
              {activeTab === "devices" && (
                <div className="space-y-6">
                  <p className={`text-sm ${textSecondary}`}>
                    These devices are signed in to your provider account. Revoke
                    sessions you don’t recognize.
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {devices.map((d) => (
                      <div
                        key={d.id}
                        className={`rounded-xl ${softBg} border ${border} p-4 flex items-start gap-4 shadow-sm`}
                      >
                        <div className="mt-0.5">
                          {d.type === "laptop" && (
                            <Laptop className={`h-6 w-6 ${textPrimary}`} />
                          )}
                          {d.type === "phone" && (
                            <Smartphone className={`h-6 w-6 ${textPrimary}`} />
                          )}
                          {d.type === "desktop" && (
                            <MonitorSmartphone
                              className={`h-6 w-6 ${textPrimary}`}
                            />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className={`flex items-center gap-2 ${textPrimary}`}>
                            <span className="font-medium">{d.name}</span>
                            {d.current && (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border ${
                                  isDarkMode
                                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                                    : "border-emerald-300 bg-emerald-50 text-emerald-700"
                                } px-2 py-0.5 text-[10px] font-semibold uppercase`}
                              >
                                Current
                              </span>
                            )}
                          </div>
                          <div className={`text-xs ${textSecondary}`}>
                            {d.location}
                          </div>
                          <div className={`text-xs ${textSecondary}`}>
                            Last active: {d.lastActive}
                          </div>
                        </div>
                        <button
                          className={`rounded-lg ${cardBg} border ${border} px-3 py-1 text-xs ${textPrimary} hover:opacity-90`}
                        >
                          Revoke
                        </button>
                      </div>
                    ))}
                  </div>

                  <div
                    className={`rounded-xl ${softBg} border ${border} p-4 flex items-center gap-3`}
                  >
                    <Wifi className={`h-5 w-5 ${textPrimary}`} />
                    <div className={`text-sm ${textSecondary}`}>
                      For best security, enable 2FA or
                      <button
                        onClick={() => setShowResetModal(true)}
                        className={`ml-1 underline underline-offset-2 decoration-dotted ${
                          isDarkMode
                            ? "decoration-slate-400 hover:text-slate-100"
                            : "decoration-slate-300 hover:text-slate-800"
                        }`}
                      >
                        Reset Password
                      </button>
                      .
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      className={`rounded-lg ${
                        isDarkMode
                          ? "bg-amber-500 hover:bg-amber-400 text-slate-900"
                          : "bg-amber-600 hover:bg-amber-700 text-white"
                      } px-4 py-2 shadow`}
                    >
                      Log out of all devices
                    </button>
                    <button
                      className={`rounded-lg ${
                        isDarkMode
                          ? "bg-rose-500 hover:bg-rose-400 text-slate-900"
                          : "bg-rose-600 hover:bg-rose-700 text-white"
                      } px-4 py-2 shadow`}
                    >
                      Deactivate Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Reset Password Popup — exact flow from Customer UI, with dark mode */}
      {showResetModal && (
        <PasswordResetModal
          onClose={() => setShowResetModal(false)}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}

/* ---------------- RESET PASSWORD MODAL (copied flow + dark mode) ---------------- */
function PasswordResetModal({
  onClose,
  isDarkMode,
}: {
  onClose: () => void;
  isDarkMode: boolean;
}) {
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"error" | "success">("error");
  const [resendCountdown, setResendCountdown] = useState(0);

  const API_BASE_URL = "http://127.0.0.1:8000";
  const CSRF_TOKEN = "0FOGM80CL1PfbBkg3gLiudCBv3A2Bhsi";

  // Countdown
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  const handleForgotPassword = async () => {
    const auth = getAuthFromStorage();
    if (!auth || !auth.email) {
      setAlertType("error");
      setAlertMessage("Authentication required. Please log in again.");
      return;
    }

    setLoading(true);
    setAlertMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password/`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRFTOKEN": CSRF_TOKEN,
        },
        body: JSON.stringify({ email: auth.email }),
      });

      if (!response.ok) throw new Error("Failed to send OTP");

      setForgotPasswordMode(true);
      setResendCountdown(60);
      setAlertType("success");
      setAlertMessage("OTP sent to your email successfully!");
    } catch (_) {
      setAlertType("error");
      setAlertMessage("Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    const auth = getAuthFromStorage();
    if (!auth || !auth.email) return;

    try {
      await fetch(`${API_BASE_URL}/auth/resend-otp/`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRFTOKEN": CSRF_TOKEN,
        },
        body: JSON.stringify({ email: auth.email, otp_type: "customer" }),
      });
      setResendCountdown(60);
      setAlertType("success");
      setAlertMessage("OTP resent successfully!");
    } catch {
      setAlertType("error");
      setAlertMessage("Failed to resend OTP. Please try again.");
    }
  };

  const handleChangePassword = async () => {
    const auth = getAuthFromStorage();
    if (!auth || !auth.token) {
      setAlertType("error");
      setAlertMessage("Authentication required. Please log in again.");
      return;
    }

    if (newPassword.length < 8) {
      setAlertType("error");
      setAlertMessage("Password must be at least 8 characters long.");
      return;
    }
    if (!oldPassword) {
      setAlertType("error");
      setAlertMessage("Please enter your old password.");
      return;
    }

    setLoading(true);
    setAlertMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/change-password/`, {
        method: "POST",
        headers: {
          accept: "application/json",
          Authorization: `Token ${auth.token}`,
          "Content-Type": "application/json",
          "X-CSRFTOKEN": CSRF_TOKEN,
        },
        body: JSON.stringify({
          token: auth.token,
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to change password");
      }

      setAlertType("success");
      setAlertMessage("Password changed successfully!");
      setTimeout(() => onClose(), 1500);
    } catch (error: any) {
      setAlertType("error");
      setAlertMessage(
        error.message || "Failed to change password. Please check your old password."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const auth = getAuthFromStorage();
    if (!auth || !auth.email || !auth.token) {
      setAlertType("error");
      setAlertMessage("Authentication required. Please log in again.");
      return;
    }

    if (newPassword.length < 8) {
      setAlertType("error");
      setAlertMessage("Password must be at least 8 characters long.");
      return;
    }
    if (otp.length !== 6) {
      setAlertType("error");
      setAlertMessage("Please enter the 6-digit OTP.");
      return;
    }

    setLoading(true);
    setAlertMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password/`, {
        method: "POST",
        headers: {
          accept: "application/json",
          Authorization: `Token ${auth.token}`,
          "Content-Type": "application/json",
          "X-CSRFTOKEN": CSRF_TOKEN,
        },
        body: JSON.stringify({ email: auth.email, otp, new_password: newPassword }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to reset password");
      }

      setAlertType("success");
      setAlertMessage("Password reset successfully!");
      setTimeout(() => onClose(), 1500);
    } catch (error: any) {
      setAlertType("error");
      setAlertMessage(
        error.message || "Failed to reset password. Please check your OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (forgotPasswordMode) handleResetPassword();
    else handleChangePassword();
  };

  return (
    <div className="fixed inset-0 z-[999]">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className={`w-full max-w-md rounded-2xl ${
            isDarkMode ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"
          } border shadow-2xl relative`}
        >
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 ${
              isDarkMode
                ? "text-slate-400 hover:text-slate-200"
                : "text-gray-400 hover:text-gray-600"
            } transition-colors`}
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="flex items-center gap-3 mb-2 px-6 pt-6">
            <div
              className={`${isDarkMode ? "bg-slate-800" : "bg-slate-100"} p-3 rounded-full`}
            >
              <KeyRound
                className={`${isDarkMode ? "text-slate-200" : "text-slate-600"} h-6 w-6`}
              />
            </div>
            <h3
              className={`text-2xl font-bold ${
                isDarkMode ? "text-slate-100" : "text-gray-900"
              }`}
            >
              {forgotPasswordMode ? "Reset Password" : "Change Password"}
            </h3>
          </div>

          {/* Alerts */}
          {alertMessage && (
            <div className="px-6 mb-2">
              <ElegantAlert
                message={alertMessage}
                type={alertType}
                onClose={() => setAlertMessage("")}
              />
            </div>
          )}

          <p className={`px-6 mb-4 text-sm ${isDarkMode ? "text-slate-400" : "text-gray-600"}`}>
            Your password must be at least 8 characters long and include upper &
            lower case letters, a number and a special character.
          </p>

          <div className="px-6 pb-6 space-y-4">
            {!forgotPasswordMode ? (
              <div className="relative">
                <label
                  className={`block text-sm font-medium mb-2 ${
                    isDarkMode ? "text-slate-300" : "text-gray-700"
                  }`}
                >
                  Old Password
                </label>
                <input
                  type={showOldPassword ? "text" : "password"}
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl outline-none transition-all border ${
                    isDarkMode
                      ? "bg-slate-800 border-slate-700 text-slate-100"
                      : "bg-white border-gray-300 text-gray-900"
                  } focus:ring-2 focus:ring-slate-500 focus:border-transparent`}
                  placeholder="Enter old password"
                />
                <button
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className={`absolute right-3 top-11 ${
                    isDarkMode ? "text-slate-400 hover:text-slate-200" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  {showOldPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            ) : (
              <div>
                <label
                  className={`block text-sm font-medium mb-2 ${
                    isDarkMode ? "text-slate-300" : "text-gray-700"
                  }`}
                >
                  Enter OTP
                </label>
                <InputOTP maxLength={6} value={otp} onChange={(v) => setOtp(v)}>
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
                <p className={`text-xs mt-2 ${isDarkMode ? "text-slate-400" : "text-gray-500"}`}>
                  Enter the 6-digit OTP sent to your email
                </p>
              </div>
            )}

            <div className="relative">
              <label
                className={`block text-sm font-medium mb-2 ${
                  isDarkMode ? "text-slate-300" : "text-gray-700"
                }`}
              >
                New Password
              </label>
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl outline-none transition-all border ${
                  isDarkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-gray-300 text-gray-900"
                } focus:ring-2 focus:ring-slate-500 focus:border-transparent`}
                placeholder="Enter new password"
              />
              <button
                onClick={() => setShowNewPassword(!showNewPassword)}
                className={`absolute right-3 top-11 ${
                  isDarkMode ? "text-slate-400 hover:text-slate-200" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            {forgotPasswordMode ? (
              <button
                onClick={handleResendOTP}
                disabled={resendCountdown > 0}
                className={`text-sm font-medium ${
                  isDarkMode
                    ? "text-slate-300 hover:text-slate-200 disabled:text-slate-600"
                    : "text-slate-600 hover:text-slate-700 disabled:text-gray-400"
                } disabled:cursor-not-allowed`}
              >
                {resendCountdown > 0 ? `Resend OTP in ${resendCountdown}s` : "Resend OTP"}
              </button>
            ) : (
              <button
                onClick={handleForgotPassword}
                disabled={loading}
                className={`text-sm font-medium ${
                  isDarkMode ? "text-slate-300 hover:text-slate-200" : "text-slate-600 hover:text-slate-700"
                }`}
              >
                Forgot your password?
              </button>
            )}

            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className={`flex-1 px-6 py-3 rounded-xl border ${
                  isDarkMode
                    ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                } transition-all duration-200 font-medium`}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className={`flex-1 px-6 py-3 rounded-xl shadow-lg transition-all duration-200 font-medium hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDarkMode
                    ? "bg-slate-200 text-slate-900 hover:bg-slate-300"
                    : "bg-gradient-to-r from-slate-500 to-gray-600 text-white hover:shadow-xl"
                }`}
              >
                {loading
                  ? "Processing..."
                  : forgotPasswordMode
                  ? "Reset Password"
                  : "Change Password"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
