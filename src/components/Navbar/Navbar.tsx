import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faBars } from '@fortawesome/free-solid-svg-icons';
import Fuse from "fuse.js";

import SubbotsLogo from '../../assets/icons/subbots.svg?react'

import './Navbar.css'

interface SearchEntry {
    key: string[];
    page: string;
    target: string;
    label: string;
}

function Navbar() {

    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenu, setMobileMenu] = useState<boolean>(false);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchEntry[]>([]);
    const [fuse, setFuse] = useState<Fuse<SearchEntry> | null>(null);
    const [open, setOpen] = useState(false);


    useEffect(() => {
        setMobileMenu(false);
    }, [location.pathname]);

    useEffect(() => {
        fetch("/data/search.json")
            .then((res) => res.json())
            .then((data: SearchEntry[]) => {

                setFuse(
                    new Fuse(data, {
                        keys: ["key"],
                        threshold: 0.3,
                    })
                );
            })
            .catch(console.error);
    }, []);


    const handleSearch = (value: string) => {
        setQuery(value);

        if (!fuse || !value.trim()) {
            setResults([]);
            return;
        }

        const res = fuse.search(value, { limit: 5 });
        setResults(res.map(r => r.item));
        setOpen(true);
    };

    const goTo = (item: SearchEntry) => {
        setOpen(false);
        setQuery("");
        setMobileMenu(false);

        navigate(item.page, {
            state: {
                targetClass: item.target
            }
        });
    };


    return (
        <section className={`navbar ${mobileMenu ? "navbar-expanded" : ""}`}>
            <div className="navbar-inner">

                <div className="navbar-container">

                    <div className="navbar-left">
                        <SubbotsLogo onClick={() => navigate("/")} />

                        <div className="navigator">
                            <div onClick={() => navigate("/")}>Home</div>
                            <div onClick={() => navigate("/projects")}>Projects</div>
                            <div onClick={() => navigate("/members")}>Members</div>
                            {/* <div onClick={() => navigate("/robots")}>Robots</div> */}
                            <div onClick={() => navigate("/sponsors")}>Sponsors</div>
                            <div onClick={() => navigate("/contact")}>Contact</div>
                        </div>
                    </div>

                    <div className="navbar-right">

                        <div className="searchbar">

                            <input
                                value={query}
                                placeholder="Search..."
                                onChange={(e) => handleSearch(e.target.value)}
                                onFocus={() => query && setOpen(true)}
                            />

                            <FontAwesomeIcon icon={faMagnifyingGlass} />

                        </div>

                        <FontAwesomeIcon
                            icon={faBars}
                            className="menu"
                            onClick={() => setMobileMenu(!mobileMenu)}
                        />

                    </div>

                </div>

                {open && (
                    <div className="search-dropdown desktop-dropdown">
                        {results.length === 0 ? (
                            <div className="no-results">No results found</div>
                        ) : (
                            results.map((r, i) => (
                                <div
                                    key={i}
                                    className="search-item"
                                    onClick={() => goTo(r)}
                                >
                                    {r.label ?? r.key[0]}
                                </div>
                            ))
                        )}
                    </div>
                )}

                <div className={`mobile-menu ${mobileMenu ? "menu-enabled" : ""}`}>
                    <div onClick={() => navigate("/")}>Home</div>
                    <div onClick={() => navigate("/projects")}>Projects</div>
                    <div onClick={() => navigate("/members")}>Members</div>
                    {/* <div onClick={() => navigate("/robots")}>Robots</div> */}
                    <div onClick={() => navigate("/sponsors")}>Sponsors</div>
                    <div onClick={() => navigate("/contact")}>Contact</div>


                    <div className="mobile-search">

                        <input
                            value={query}
                            placeholder="Search..."
                            onChange={(e) => handleSearch(e.target.value)}
                        />

                        <div className="search-dropdown mobile-dropdown">

                            {results.length === 0 && query ? (
                                <div className="no-results">No results found</div>
                            ) : (
                                results.map((r, i) => (
                                    <div
                                        key={i}
                                        className="search-item"
                                        onClick={() => goTo(r)}
                                    >
                                        {r.label ?? r.key[0]}
                                    </div>
                                ))
                            )}

                        </div>
                    </div>

                </div>

            </div>
        </section>
    )

}

export default Navbar;