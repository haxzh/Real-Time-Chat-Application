import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../apiCalls/auth";
import { showLoader, hideLoader } from "../redux/LoaderSlice";
import { useDispatch } from "react-redux";
import { toast } from 'react-hot-toast';

function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [user, setUser] = React.useState({
        email: '',
        password: ''
    });

    async function onFormSubmit(event) {
        event.preventDefault();
        if (!user.email || !user.password) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            dispatch(showLoader());
            const response = await loginUser(user);
            dispatch(hideLoader());

            if (response.success) {
                toast.success(response.message || "Login successful");
                localStorage.setItem('token', response.token);
                navigate("/");
            } else {
                toast.error(response.message || "Login failed");
            }
        } catch (error) {
            dispatch(hideLoader());
            toast.error(error.message || "Login failed. Please try again.");
        }
    }

    return (
        <div className="container">
            <div className="card">
                <div className="card_title">
                    <div className="auth-brand-badge">
                        <i className="fa-solid fa-comments"></i> QuickChat
                    </div>
                    <h1>Welcome Back</h1>
                    <p>Enter your credentials to access your chats</p>
                </div>
                <div className="form">
                    <form onSubmit={onFormSubmit}>
                        <div className="input-group">
                            <input
                                type="email"
                                placeholder="Enter your email address"
                                value={user.email}
                                required
                                onChange={(e) => setUser({ ...user, email: e.target.value })}
                            />
                            <i className="fa-solid fa-envelope"></i>
                        </div>

                        <div className="input-group" style={{ marginTop: '14px' }}>
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={user.password}
                                required
                                onChange={(e) => setUser({ ...user, password: e.target.value })}
                            />
                            <i className="fa-solid fa-lock"></i>
                        </div>

                        <button type="submit">
                            <span>Sign In</span>
                            <i className="fa-solid fa-arrow-right" style={{ margin: 0, fontSize: '14px' }}></i>
                        </button>
                    </form>
                </div>
                <div className="card_terms">
                    <span>Don't have an account yet?
                        <Link to="/signup">Create one now</Link>
                    </span>
                </div>
            </div>
        </div>
    );
}

export default Login;
