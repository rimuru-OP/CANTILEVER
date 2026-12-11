import "../../stylesheets/MainContent.css";
import LatestPosts from "./LatestPosts.jsx";
import Sidebar from "./Sidebar.jsx";

export default function MainContent() {
    return (
        <div className="divider">

            <LatestPosts />

            <Sidebar />

        </div>
    );
}