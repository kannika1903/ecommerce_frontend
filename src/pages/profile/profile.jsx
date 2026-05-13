import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import "./profile.css";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    shopName: "",
    profileImg: null,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/user/profile");

        if (res?.success && res.user) {
          setUser(res.user);

          setFormData({
            name: res.user.name || "",
            phone: res.user.phone || "",
            address: res.user.address || "",
            shopName: res.user.shopName || "",
            profileImg: null,
          });
        }
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "profileImg") {
      setFormData({ ...formData, profileImg: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const form = new FormData();

      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) form.append(key, formData[key]);
      });

      const res = await api.putForm("/user/update", form);

      if (res.success) {
        alert("Profile updated successfully!");
        setUser(res.user);
      }
    } catch {
      alert("Update failed");
    }
  };

  if (loading) return <p className="loading">Loading profile...</p>;
  if (!user) return <p>User not found</p>;

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2 className="profile-title">My Profile</h2>

        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="profile-photo-box">
            <img
              src={
                formData.profileImg
                  ? URL.createObjectURL(formData.profileImg)
                  : user.profileImg || "/placeholder.png"
              }
              alt="Profile"
            />

            <label className="upload-btn">
              Change Photo
              <input
                type="file"
                name="profileImg"
                onChange={handleChange}
                hidden
              />
            </label>
          </div>

          <div className="input-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label>Phone</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          {user.role?.name === "Customer" && (
            <div className="input-group">
              <label>Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
              />
            </div>
          )}

          {user.role?.name === "Seller" && (
            <div className="input-group">
              <label>Shop Name</label>
              <input
                type="text"
                name="shopName"
                value={formData.shopName}
                onChange={handleChange}
              />
            </div>
          )}

          <button className="update-btn" type="submit">
            Update Profile
          </button>
        </form>
      </div>
    </div>
  );
}
