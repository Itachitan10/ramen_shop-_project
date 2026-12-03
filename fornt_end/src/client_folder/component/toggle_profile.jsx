
import { useState, useEffect } from "react";
import {User,X,Mail,Phone,Pencil,Lock,Eye,EyeOff,KeyRound,} from "lucide-react";
const api_url = import.meta.env.VITE_API_URL  || "http://localhost:4000"
const newLocal = JSON.parse(localStorage.getItem('token'));
const jwt = newLocal


export default function Toggle_profile({isOpen, onClose,profile,onSave,}) {
  const [form, setForm] = useState({fullName: "",email: "",phone: "",});
  const [passwords, setPasswords] = useState({currentPassword: "",newPassword: "", confirmPassword: "", });
  const [showPassword, setShowPassword] = useState({current: false,new: false,confirm: false,});




  const validatePasswords = () => {        
  const { newPassword, confirmPassword } = passwords;

  if (!newPassword || !confirmPassword) {
    // alert("Please fill in both password fields.");
    return false;
  }

  if (newPassword.length < 8) {
    // alert("Password must be at least 8 characters.");
    return false;
  }

  if (newPassword !== confirmPassword) {
    // alert("Passwords do not match.");
    return false;
  }
  return true;
};


  const save_info =  async  ()=>{ 
    if(validatePasswords() || form.fullName && form.email && form.phone){
    const response = await fetch(`${api_url}/update_user_info`, {
    method: "PUT",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${jwt?.token}`,
  },
  body: JSON.stringify({
    fullName: form.fullName,
    email: form.email,
    phone: form.phone,
    newPassword: passwords.newPassword,
  }),
});
console.log(response);
    }
    
    
  }




  useEffect(() => {
    if (isOpen) { setForm({  fullName: profile?.fullName || "",  email: profile?.email || " ", phone: profile?.phone || "", });
      setPasswords({currentPassword: "", newPassword: "",  confirmPassword: "", });
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev , 
      [name] : value
    }))
  };

  const handlePasswordChange = (e) => {
    const {name, value} = e.target;

   setPasswords((prev) => ({
    ...prev, 
    [name] : value
   }))
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      passwords.newPassword &&
      passwords.newPassword !== passwords.confirmPassword
    ) {
      alert("New password and confirm password do not match.");
      return;
    }

    if (
      passwords.newPassword &&
      !passwords.currentPassword
    ) {
      alert("Please enter your current password.");
      return;
    }

    onSave?.(form);

    if (passwords.newPassword) {
      alert("Profile updated. Password reset still needs backend integration.");
    }

    onClose?.();
  };

  const initials = form.fullName
    ?.split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const inputStyle =
    "w-full rounded-xl border border-[#e4d9c8] bg-[#f7f1e5] py-3 pl-11 pr-4 text-sm text-[#211b16] outline-none transition focus:border-[#d62828] focus:ring-2 focus:ring-[#d62828]/10";

  const passwordInputStyle =
    "w-full rounded-xl border border-[#e4d9c8] bg-[#f7f1e5] py-3 pl-11 pr-11 text-sm text-[#211b16] outline-none transition focus:border-[#d62828] focus:ring-2 focus:ring-[#d62828]/10";

  const togglePassword = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211b16]/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#e4d9c8] bg-[#fffdf8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e4d9c8] px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-[#211b16]">
              Edit Profile
            </h2>

            <p className="mt-1 text-sm text-[#766b5e]">
              Update your personal information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#766b5e] transition hover:bg-[#f7f1e5] hover:text-[#d62828]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Avatar */}
        <div className="flex flex-col items-center bg-[#f7f1e5] px-6 py-7">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#fffdf8] bg-[#ffc72c] text-2xl font-bold text-[#211b16] shadow-sm">
              {initials || "U"}
            </div>

            <div className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#fffdf8] bg-[#d62828] text-white">
              <Pencil size={12} />
            </div>
          </div>

          <h3 className="mt-3 font-semibold text-[#211b16]">
            {form.fullName || "Your Name"}
          </h3>

          <p className="text-xs text-[#766b5e]">
            Customer Profile
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          {/* Personal Information */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-[#211b16]">
              Personal Information
            </h3>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#211b16]">
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f1d18]"
                  />

                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    className={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#211b16]">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f1d18]"
                  />

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    className={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#211b16]">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f1d18]"
                  />

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    required
                    className={inputStyle}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Password Reset */}
          <div className="border-t border-[#e4d9c8] pt-5">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#fcebea] text-[#d62828]">
                <KeyRound size={17} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#211b16]">
                  Password Reset
                </h3>
                <p className="text-[11px] text-[#766b5e]">
                  Change your account password
                </p>
              </div>
            </div>

            <div className="space-y-4">

              {/* Current Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#211b16]">
                  Current Password
                </label>

                <div className="relative">
                  <Lock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f1d18]"
                  />

                  <input   type={showPassword.current ? "text" : "password"}
                    name="currentPassword"
                    value={passwords.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    className={passwordInputStyle}
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    onClick={() => togglePassword("current")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#766b5e]"
                  >
                    {showPassword.current ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#211b16]">
                  New Password
                </label>

                <div className="relative">
                  <Lock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f1d18]"
                  />

                  <input
                    type={showPassword.new ? "text" : "password"}
                    name="newPassword"
                    value={passwords.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                    minLength={8}
                    className={passwordInputStyle}
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    onClick={() => togglePassword("new")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#766b5e]"
                  >
                    {showPassword.new ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#211b16]">
                  Confirm New Password
                </label>

                <div className="relative">
                  <Lock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f1d18]"
                  />

                  <input
                    type={showPassword.confirm ? "text" : "password"}
                    name="confirmPassword"
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    minLength={8}
                    className={passwordInputStyle}
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    onClick={() => togglePassword("confirm")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#766b5e]"
                  >
                    {showPassword.confirm ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-[#999084]">
                Leave the password fields empty if you don't want to change your password.
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-[#e4d9c8] pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-[#e4d9c8] px-5 py-3 text-sm font-semibold text-[#766b5e] transition hover:bg-[#f7f1e5]"
            >
              Cancel
            </button>

            <button onClick={() =>save_info()} type="submit"  className="flex-1 rounded-xl bg-[#d62828] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#a92820]" >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
