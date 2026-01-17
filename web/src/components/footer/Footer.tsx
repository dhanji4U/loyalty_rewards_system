import React from "react";
import { Link } from "react-router-dom";
import GLOBALS from "../../config/contants";

const Footer: React.FC = () => {
    return (
        <footer className="footer">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-md-6">
                        {new Date().getFullYear()} &copy; {GLOBALS.APP_NAME}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
