import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "./CategoryMenu.css";

const MAIN_CATEGORIES = ["mobiles", "electronics", "fashion"];

export default function CategoryMenu() {
  const [categories, setCategories] = useState([]);
  const [activeMain, setActiveMain] = useState(null);
  const [activeChild, setActiveChild] = useState(null);
  const [activeSub, setActiveSub] = useState(null); // level 3 hover
  const navigate = useNavigate();

  useEffect(() => {
    const loadCategories = async () => {
      const res = await api.get("/category/read");
      const filtered = res.categories.filter(cat =>
        MAIN_CATEGORIES.includes(cat.slug)
      );
      setCategories(filtered);
    };
    loadCategories();
  }, []);

  const goToCategory = (path) => {
    navigate(`/category/${path.join("/")}`);
  };

  return (
    <nav className="navbar-category-menu">
      {categories.map(main => (
        <div
          key={main.id}
          className="navbar-category"
          onMouseEnter={() => setActiveMain(main)}
          onMouseLeave={() => {
            setActiveMain(null);
            setActiveChild(null);
            setActiveSub(null);
          }}
        >
          <span className="navbar-category-title">{main.name}</span>

          {activeMain?.id === main.id && main.children?.length > 0 && (
            <div className="mega-menu">
              <div className="mega-left">
                {main.children.map(child => (
                  <div
                    key={child.id}
                    className={`mega-left-item ${activeChild?.id === child.id ? "active" : ""}`}
                    onMouseEnter={() => {
                      setActiveChild(child);
                      setActiveSub(null);
                    }}
                    onClick={() => {
                      if (!child.children || child.children.length === 0) {
                        goToCategory([main.slug, child.slug]);
                      }
                    }}
                  >
                    {child.name}

                    {/* Level 3 submenu */}
                    {activeChild?.id === child.id && child.children?.length > 0 && (
                      <div className="sub-menu">
                        {child.children.map(sub => (
                          <div
                            key={sub.id}
                            className="sub-menu-item"
                            onMouseEnter={() => {
                              setActiveSub(sub);
                            }}
                            onClick={() => {
                              if (!sub.children || sub.children.length === 0) {
                                goToCategory([main.slug, child.slug, sub.slug]);
                              }
                            }}
                          >
                            {sub.name}

                            {/* Level 4 submenu */}
                            {activeSub?.id === sub.id && sub.children?.length > 0 && (
                              <div className="sub-sub-menu">
                                {sub.children.map(last => (
                                  <div
                                    key={last.id}
                                    className="sub-sub-menu-item"
                                    onClick={() =>
                                      goToCategory([
                                        main.slug,
                                        child.slug,
                                        sub.slug,
                                        last.slug
                                      ])
                                    }
                                  >
                                    {last.name}
                                  </div>
                                ))}
                              </div>
                            )}

                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}
