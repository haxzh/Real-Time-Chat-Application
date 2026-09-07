import React from 'react';
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from '../apiCalls/auth';
import { showLoader, hideLoader } from '../redux/LoaderSlice';
import { toast } from 'react-hot-toast';
import { useDispatch } from "react-redux";

function Signup() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [user, setUser] = React.useState({
        firstname: '',
        lastname: '',
        email: '',
        password: ''
    });

    async function onFormSubmit(event) {
        event.preventDefault();
        if (!user.firstname || !user.lastname || !user.email || !user.password) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            dispatch(showLoader());
            const response = await signupUser(user);
            dispatch(hideLoader());

            if (response.success) {
                toast.success(response.message || "Account created successfully! Please login.");
                navigate("/login");
            } else {
                toast.error(response.message || "Signup failed");
            }
        } catch (err) {
            dispatch(hideLoader());
            toast.error(err.message || "Signup failed. Please try again.");
        }
    }
    
    return (
        <div className="container">
            <div className="card">
                <div className="card_title">
                    <div className="auth-brand-badge">
                        <i className="fa-solid fa-comments"></i> QuickChat
                    </div>
                    <h1>Create Account</h1>
                    <p>Join QuickChat to connect with friends & teams</p>
                </div>
                <div className="form">
                    <form onSubmit={onFormSubmit}>
                        <div className="column">
                            <div className="input-group">
                                <input
                                    type="text"
                                    placeholder="First Name"
                                    value={user.firstname}
                                    required
                                    onChange={(e) => setUser({ ...user, firstname: e.target.value })}
                                />
                                <i className="fa-solid fa-user"></i>
                            </div>
                            <div className="input-group">
                                <input
                                    type="text"
                                    placeholder="Last Name"
                                    value={user.lastname}
                                    required
                                    onChange={(e) => setUser({ ...user, lastname: e.target.value })}
                                />
                                <i className="fa-solid fa-user"></i>
                            </div>
                        </div>

                        <div className="input-group" style={{ marginTop: '14px' }}>
                            <input
                                type="email"
                                placeholder="Email Address"
                                value={user.email}
                                required
                                onChange={(e) => setUser({ ...user, email: e.target.value })}
                            />
                            <i className="fa-solid fa-envelope"></i>
                        </div>

                        <div className="input-group" style={{ marginTop: '14px' }}>
                            <input
                                type="password"
                                placeholder="Password (min 6 characters)"
                                value={user.password}
                                required
                                minLength={6}
                                onChange={(e) => setUser({ ...user, password: e.target.value })}
                            />
                            <i className="fa-solid fa-lock"></i>
                        </div>

                        <button type="submit">
                            <span>Get Started</span>
                            <i className="fa-solid fa-arrow-right" style={{ margin: 0, fontSize: '14px' }}></i>
                        </button>
                    </form>
                </div>
                <div className="card_terms">
                    <span>Already have an account?
                        <Link to="/login">Sign in here</Link>
                    </span>
                </div>
            </div>
        </div>
    );
}

export default Signup;
