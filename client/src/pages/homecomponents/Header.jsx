import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

function Header({ socket }) {
  const { user } = useSelector((state) => state.userReducer);
  const navigate = useNavigate();

  function getFullname() {
    if (!user?.firstname || !user?.lastname) return "My Profile";
    let fname =
      user.firstname.charAt(0).toUpperCase() +
      user.firstname.slice(1).toLowerCase();
    let lname =
      user.lastname.charAt(0).toUpperCase() +
      user.lastname.slice(1).toLowerCase();
    return `${fname} ${lname}`.trim();
  }

  function getInitials() {
    if (!user?.firstname || !user?.lastname) return "U";
    let f = user.firstname.charAt(0).toUpperCase();
    let l = user.lastname.charAt(0).toUpperCase();
    return f + l;
  }

  const logout = () => {
    localStorage.removeItem("token");
    if (socket && user?._id) {
      socket.emit("user-offline", user._id);
    }
    navigate("/login");
  };

  return (
    <div className="app-header">
      <div className="app-logo" onClick={() => navigate("/")}>
        <i className="fa-solid fa-comments"></i>
        <span>QuickChat</span>
      </div>
      <div className="app-user-profile">
        <div 
          className="logged-user-pill" 
          onClick={() => navigate("/profile")}
          title="View and edit your profile"
        >
          {user?.profilePic ? (
            <img
              src={user.profilePic}
              alt="profile-pic"
              className="logged-user-profile-pic"
            />
          ) : (
            <div className="logged-user-profile-pic">
              {getInitials()}
            </div>
          )}
          <div className="logged-user-name">{getFullname()}</div>
          <i className="fa-solid fa-chevron-right" style={{ fontSize: '11px', color: '#64748b', margin: 0 }}></i>
        </div>

        <button className="logout-button" onClick={logout} title="Sign Out">
          <i className="fa-solid fa-right-from-bracket"></i>
        </button>
      </div>
    </div>
  );
}

export default Header;


