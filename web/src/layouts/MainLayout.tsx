import React, { ReactNode } from 'react'
import Header from '../components/header/Header'
import LeftSidebar from '../components/left_sidebar/LeftSidebar'
import Footer from '../components/footer/Footer'

interface MainLayoutProps {
    children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    return (
        <>
            <div id="wrapper">
                <Header />
                <LeftSidebar />
                {children}
                <Footer />
            </div>
        </>
    )
}

export default MainLayout
