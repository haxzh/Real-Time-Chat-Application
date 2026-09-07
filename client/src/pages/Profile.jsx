import moment from "moment";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { showLoader, hideLoader } from "../redux/LoaderSlice";
import { uploadProfilePic } from "../apiCalls/Users";
import toast from "react-hot-toast";
import { setUser } from "../redux/UserSlice";
import { Link } from "react-router-dom";

function Profile() {
  const { user } = useSelector((state) => state.userReducer);
  const [image, setImage] = useState("");
  const dispatch = useDispatch();

  useEffect(() => {
    if (user?.profilePic) {
      setImage(user.profilePic);
    }
  }, [user]);

  function getInitials() {
    if (!user) return "";
    let f = user?.firstname?.charAt(0)?.toUpperCase() || "";
    let l = user?.lastname?.charAt(0)?.toUpperCase() || "";
    return f + l;
  }

  function getFullname() {
    if (!user) return "";
    let fname =
      (user?.firstname?.charAt(0)?.toUpperCase() || "") +
      (user?.firstname?.slice(1)?.toLowerCase() || "");
    let lname =
      (user?.lastname?.charAt(0)?.toUpperCase() || "") +
      (user?.lastname?.slice(1)?.toLowerCase() || "");
    return `${fname} ${lname}`.trim();
  }

  const onFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      setImage(reader.result);
    };
  };

  const updateProfilePic = async () => {
    if (!image) {
      toast.error("Please select an image first");
      return;
    }
    try {
      dispatch(showLoader());
      const response = await uploadProfilePic(user?._id, image);
      dispatch(hideLoader());

      if (response.success) {
        toast.success(response.message || "Profile picture updated!");
        dispatch(setUser(response.data));
      } else {
        toast.error(response.message || "Failed to upload image");
      }
    } catch (err) {
      toast.error(err.message || "Error uploading image");
      dispatch(hideLoader());
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-gradient)", padding: "30px 15px", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="profile-page-container">
        {/* Hero Top Banner */}
        <div className="profile-hero-banner">
          <Link to="/" className="profile-back-btn">
            <i className="fa-solid fa-arrow-left"></i>
            <span>Back to Chats</span>
          </Link>
        </div>

        {/* Profile Details Body */}
        <div className="profile-body">
          <div className="profile-pic-container">
            <label htmlFor="profile-upload" className="profile-avatar-wrapper" title="Click to change photo">
              {image ? (
                <img
                  src={image}
                  alt="Profile Pic"
                  className="user-profile-pic-upload"
                />
              ) : (
                <div className="user-default-profile-avatar">{getInitials()}</div>
              )}
              <div className="avatar-upload-overlay">
                <i className="fa-solid fa-camera" style={{ fontSize: "20px" }}></i>
                <span>Change Photo</span>
              </div>
            </label>
            <input
              id="profile-upload"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={onFileSelect}
            />
          </div>

          <div className="profile-user-heading">
            <h1>{getFullname()}</h1>
            <p>Member of QuickChat</p>
          </div>

          <div className="profile-info-grid">
            <div className="profile-info-card">
              <div className="profile-info-label">
                <i className="fa-solid fa-user" style={{ marginRight: "6px" }}></i> First Name
              </div>
              <div className="profile-info-value">{user?.firstname || "-"}</div>
            </div>

            <div className="profile-info-card">
              <div className="profile-info-label">
                <i className="fa-solid fa-user" style={{ marginRight: "6px" }}></i> Last Name
              </div>
              <div className="profile-info-value">{user?.lastname || "-"}</div>
            </div>

            <div className="profile-info-card">
              <div className="profile-info-label">
                <i className="fa-solid fa-envelope" style={{ marginRight: "6px" }}></i> Email Address
              </div>
              <div className="profile-info-value">{user?.email || "-"}</div>
            </div>

            <div className="profile-info-card">
              <div className="profile-info-label">
                <i className="fa-solid fa-calendar-days" style={{ marginRight: "6px" }}></i> Joined On
              </div>
              <div className="profile-info-value">
                {user?.createdAt ? moment(user.createdAt).format("MMM DD, YYYY") : "Recently"}
              </div>
            </div>
          </div>

          <div className="select-profile-pic-container">
            <button className="upload-image-btn" onClick={updateProfilePic}>
              <i className="fa-solid fa-cloud-arrow-up" style={{ marginRight: "8px" }}></i>
              Save Profile Picture
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
