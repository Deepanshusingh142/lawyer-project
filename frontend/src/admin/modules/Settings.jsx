import { useState } from "react";
import API from "../../api/axios";

export default function Settings() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleUpdate = async () => {
    await API.put("/super_user/update-profile/", { full_name: fullName, email });
    alert("Profile updated successfully!");
  };

  const handlePasswordChange = async () => {
    await API.post("/super_user/reset-password/", { email, new_password: newPassword });
    alert("Password changed successfully!");
  };

  return (
    <section>
      <h2>Settings</h2>
      <div>
        <input type="text" placeholder="Full Name" onChange={(e) => setFullName(e.target.value)} />
        <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
        <button onClick={handleUpdate}>Update Profile</button>
      </div>
      <div>
        <input type="password" placeholder="New Password" onChange={(e) => setNewPassword(e.target.value)} />
        <button onClick={handlePasswordChange}>Change Password</button>
      </div>
    </section>
  );
}
