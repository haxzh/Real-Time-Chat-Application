import { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getLoggedUser, getAllUsers } from "../apiCalls/Users";
import { useDispatch, useSelector } from "react-redux";
import { showLoader, hideLoader } from "../redux/LoaderSlice";
import { toast } from "react-hot-toast";
import { setUser, setAllUsers, setAllChats } from "../redux/UserSlice";
import { getAllChats } from "../apiCalls/Chat";

function ProtectedRoute({ children }) {
    const { user } = useSelector(state => state.userReducer);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const fetchInitialData = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            dispatch(showLoader());
            
            // 1. Fetch logged-in user
            const userResponse = await getLoggedUser();
            if (userResponse.success) {
                dispatch(setUser(userResponse.data));
            } else {
                localStorage.removeItem('token');
                toast.error(userResponse.message || "Session expired. Please login again.");
                dispatch(hideLoader());
                navigate('/login');
                return;
            }

            // 2. Fetch all other users
            const usersResponse = await getAllUsers();
            if (usersResponse.success) {
                dispatch(setAllUsers(usersResponse.data));
            }

            // 3. Fetch user's chats
            const chatsResponse = await getAllChats();
            if (chatsResponse.success) {
                dispatch(setAllChats(chatsResponse.data));
            }

            dispatch(hideLoader());
        } catch (error) {
            dispatch(hideLoader());
            localStorage.removeItem('token');
            navigate('/login');
        }
    }, [dispatch, navigate]);

    useEffect(() => {
        fetchInitialData();
    }, [fetchInitialData]);

    return (
        <div>
            {user && children}
        </div>
    );
}

export default ProtectedRoute;