import React, { useContext } from "react";
import DiscoverContainer from "./components/DiscoverContainer";
import Footer from "./components/Footer";
import GenersContainer from "./components/GenersContainer";
import MostPopularContainer from "./components/MostPopularContainer";
import MostPopularList from "./components/MostPopularList";
import MostRatedPublisher from "./components/MostRatedPublisher";
import { AuthContext } from "../../shared/context/auth-context";

const Home = props => {
    document.title = `Freelance`
    const auth = useContext(AuthContext);

    return <div >
        {auth.isLoggedIn && (
            <div style={{
                padding: '2rem',
                background: 'rgba(99, 102, 241, 0.1)',
                textAlign: 'center',
                margin: '1rem 2rem',
                borderRadius: '16px',
                border: '1px solid rgba(99, 102, 241, 0.2)'
            }}>
                <h2 style={{ color: '#fff', marginBottom: '0.5rem' }}>
                    Welcome back, {auth.userRole === 'agent' ? 'Agent' : 'Client'}!
                </h2>
                <p style={{ color: '#94a3b8' }}>
                    {auth.userRole === 'agent'
                        ? 'Manage your job postings and track your earnings here.'
                        : 'Explore the latest freelance opportunities and find your next project.'}
                </p>
            </div>
        )}

        <DiscoverContainer />
        <GenersContainer />
        <MostPopularContainer />
        <MostPopularList />

        <MostRatedPublisher />
        <Footer />
    </div>
}


export default Home