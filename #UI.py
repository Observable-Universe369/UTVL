#UI.py
#UI.py
#----------------------------------Initial Mechanism-------------------------------
from __future__ import annotations
import os
import streamlit as st
from copy import deepcopy
from urllib.parse import urlparse,parse_qs
import re
from typing import Any 

import streamlit as st

def utvl_home_ui():

    # =========================================================
    # UT-VL PREMIUM DESIGN SYSTEM
    # =========================================================

    st.markdown("""
    <style>

    /* GLOBAL BACKGROUND */

    .stApp {
        background: #070910;
        color: #F4F5FA;
    }

    [data-testid="stHeader"] {
        background: transparent;
    }

    [data-testid="stMainBlockContainer"] {
        max-width: 1500px;
        padding-top: 1.4rem;
        padding-bottom: 4rem;
    }

    #MainMenu, footer {
        visibility: hidden;
    }

    /* SIDEBAR */

    [data-testid="stSidebar"] {
        background: #0A0D17;
        border-right: 1px solid rgba(185,161,255,0.12);
    }

    [data-testid="stSidebar"] > div:first-child {
        padding-top: 25px;
    }

    .utvl-logo {
        font-size: 27px;
        font-weight: 850;
        letter-spacing: 3px;
        color: #F4F5FA;
        margin: 0 0 4px 5px;
    }

    .utvl-logo span {
        color: #B9A1FF;
    }

    .utvl-sidebar-caption {
        font-size: 9px;
        letter-spacing: 2px;
        color: #777F91;
        margin: 0 0 30px 7px;
    }

    .utvl-nav-label {
        color: #737C90;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 2px;
        margin: 25px 0 12px 7px;
    }

    [data-testid="stSidebar"] .stButton button {
        background: transparent;
        color: #A4A9B9;
        border: 1px solid transparent;
        border-radius: 10px;
        text-align: left;
        padding: 10px 13px;
        font-size: 13px;
        font-weight: 500;
        transition: all .2s ease;
    }

    [data-testid="stSidebar"] .stButton button:hover {
        background: #17182A;
        color: #C9B8FF;
        border-color: rgba(185,161,255,.2);
    }

    /* TOP BAR */

    .utvl-top-brand {
        font-size: 12px;
        color: #9299AA;
        letter-spacing: 1.5px;
        font-weight: 700;
        padding-top: 12px;
    }

    /* HERO SECTION */

    .utvl-hero {
        position: relative;
        overflow: hidden;
        min-height: 390px;
        padding: 55px 48px;
        border-radius: 23px;
        border: 1px solid rgba(185,161,255,.18);

        background:
            radial-gradient(
                ellipse at 80% 20%,
                rgba(119,152,255,.20),
                transparent 38%
            ),
            radial-gradient(
                ellipse at 95% 85%,
                rgba(136,116,255,.20),
                transparent 40%
            ),
            radial-gradient(
                ellipse at 10% 100%,
                rgba(103,232,249,.09),
                transparent 40%
            ),
            linear-gradient(
                115deg,
                #101321 0%,
                #111829 55%,
                #17162D 100%
            );

        margin-top: 22px;
        margin-bottom: 38px;
    }

    .utvl-hero:after {
        content: "";
        position: absolute;
        width: 300px;
        height: 300px;
        right: 5%;
        top: 10%;
        border-radius: 50%;
        border: 1px solid rgba(185,161,255,.10);
        box-shadow:
            0 0 80px rgba(136,116,255,.10),
            inset 0 0 70px rgba(103,232,249,.05);
        pointer-events: none;
    }

    .utvl-eyebrow {
        color: #67E8F9;
        font-size: 10px;
        letter-spacing: 3px;
        font-weight: 750;
        margin-bottom: 22px;
    }

    .utvl-hero h1 {
        font-size: clamp(38px, 5vw, 65px);
        line-height: 1.10;
        letter-spacing: -2.5px;
        font-weight: 850;
        color: #F4F5FA;
        margin: 0 0 10px 0;
    }

    .utvl-hero h1 span {
        background: linear-gradient(
            90deg,
            #C7B5FF,
            #9288FF,
            #67E8F9
        );
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .utvl-hero-description {
        max-width: 560px;
        color: #A6ACBF;
        font-size: 14px;
        line-height: 1.9;
        margin-top: 18px;
    }

    .utvl-hero-label {
        display: inline-block;
        padding: 7px 12px;
        border: 1px solid rgba(103,232,249,.22);
        border-radius: 30px;
        color: #8BEAF5;
        font-size: 9px;
        letter-spacing: 2px;
        margin-bottom: 17px;
        background: rgba(103,232,249,.04);
    }

    /* SEARCH */

    .stTextInput input {
        background: #101421 !important;
        color: #F4F5FA !important;
        border: 1px solid rgba(185,161,255,.22) !important;
        border-radius: 11px !important;
        min-height: 48px;
        font-size: 13px;
    }

    .stTextInput input:focus {
        border-color: #B9A1FF !important;
        box-shadow: 0 0 0 1px rgba(185,161,255,.15) !important;
    }

    /* SECTION HEADINGS */

    .utvl-section-title {
        color: #F4F5FA;
        font-size: 23px;
        font-weight: 750;
        letter-spacing: -.5px;
        margin: 35px 0 7px 0;
    }

    .utvl-section-description {
        color: #858DA0;
        font-size: 12px;
        margin-bottom: 21px;
    }

    /* CATEGORY CARDS */

    .utvl-category {
        min-height: 145px;
        padding: 21px 18px;
        border-radius: 15px;
        border: 1px solid rgba(185,161,255,.12);
        background: linear-gradient(
            145deg,
            #151829,
            #101722
        );
        transition: all .25s ease;
        margin-bottom: 15px;
    }

    .utvl-category:hover {
        transform: translateY(-4px);
        border-color: rgba(103,232,249,.48);
        background: linear-gradient(
            145deg,
            #1C1C35,
            #121D2C
        );
    }

    .utvl-category-icon {
        font-size: 26px;
        margin-bottom: 13px;
    }

    .utvl-category h3 {
        color: #F1F2FA;
        font-size: 14px;
        font-weight: 700;
        margin: 0 0 7px 0;
    }

    .utvl-category p {
        color: #8E96A9;
        font-size: 11px;
        margin: 0;
    }

    /* FEATURED CONTENT */

    .utvl-feature {
        background: #111724;
        border: 1px solid rgba(185,161,255,.13);
        border-radius: 15px;
        overflow: hidden;
        transition: all .25s ease;
        margin-bottom: 15px;
    }

    .utvl-feature:hover {
        transform: translateY(-4px);
        border-color: rgba(103,232,249,.42);
    }

    .utvl-feature img {
        width: 100%;
        height: 180px;
        object-fit: cover;
        display: block;
    }

    .utvl-feature-content {
        padding: 17px;
    }

    .utvl-feature-tag {
        font-size: 9px;
        font-weight: 750;
        letter-spacing: 1.7px;
        color: #67E8F9;
    }

    .utvl-feature h3 {
        font-size: 15px;
        color: #F4F5FA;
        margin: 10px 0;
    }

    .utvl-feature p {
        font-size: 11px;
        color: #9299AA;
        line-height: 1.7;
        margin-bottom: 0;
    }

    /* SIDEBAR FOOTER */

    .utvl-sidebar-footer {
        color: #747D90;
        font-size: 9px;
        letter-spacing: 1.5px;
        padding: 20px 5px;
        border-top: 1px solid rgba(185,161,255,.12);
        margin-top: 30px;
    }

    /* BUTTONS */

    .stButton button {
        border-radius: 10px;
        background: #17182A;
        color: #C8BAFF;
        border: 1px solid rgba(185,161,255,.20);
        transition: .2s ease;
    }

    .stButton button:hover {
        background: #22203A;
        border-color: #B9A1FF;
        color: #FFFFFF;
    }

    /* RESPONSIVE */

    @media(max-width: 768px) {
        .utvl-hero {
            padding: 35px 22px;
            min-height: 330px;
        }

        .utvl-hero h1 {
            font-size: 38px;
        }

        .utvl-hero:after {
            opacity: .4;
            right: -100px;
        }

        .utvl-section-title {
            font-size: 20px;
        }

        .utvl-feature img {
            height: 150px;
        }
    }

    </style>
    """, unsafe_allow_html=True)


    # =========================================================
    # LEFT SIDEBAR
    # =========================================================

    with st.sidebar:

        st.markdown("""
        <div class="utvl-logo">UT<span>·</span>VL</div>
        <div class="utvl-sidebar-caption">
            USE OF TIME FOR VALUE OF LIFE
        </div>
        <div class="utvl-nav-label">WORKSPACE</div>
        """, unsafe_allow_html=True)

        navigation = [
            ("⌂", "Home"),
            ("◈", "Discover"),
            ("▷", "Video Workspace"),
            ("✦", "Sparks"),
            ("⬡", "Creator Studio"),
            ("▤", "Library"),
            ("◎", "Live & Community"),
        ]

        for icon, page in navigation:

            if st.button(
                f"{icon}   {page}",
                key=f"utvl_nav_{page}",
                use_container_width=True
            ):
                st.session_state.page = page
                st.rerun()

        st.markdown("""
        <div class="utvl-nav-label">PERSONAL</div>
        """, unsafe_allow_html=True)

        if st.button(
            "⚙   Account",
            key="utvl_account_navigation",
            use_container_width=True
        ):
            st.session_state.page = "Account"
            st.rerun()

        st.markdown("""
        <div class="utvl-sidebar-footer">
            UT-VL · LEARN. CREATE. GROW.
        </div>
        """, unsafe_allow_html=True)


    # =========================================================
    # TOP BAR
    # =========================================================

    top_left, top_right = st.columns([8, 1])

    with top_left:
        st.markdown("""
        <div class="utvl-top-brand">
            YOUR KNOWLEDGE. YOUR UNIVERSE.
        </div>
        """, unsafe_allow_html=True)

    with top_right:
        if st.button("⌕", key="utvl_top_search"):
            st.session_state.utvl_search_focus = True


    # =========================================================
    # HERO SECTION
    # =========================================================

    st.markdown("""
    <section class="utvl-hero">

        <div class="utvl-hero-label">
            YOUR LEARNING UNIVERSE
        </div>

        <div class="utvl-eyebrow">
            DISCOVER · LEARN · CREATE · GROW
        </div>

        <h1>
            Think beyond.<br>
            <span>Build without limits.</span>
        </h1>

        <div class="utvl-hero-description">
            Explore knowledge. Discover ideas.
            Develop skills. Turn your time into
            something valuable.
        </div>

    </section>
    """, unsafe_allow_html=True)


    # =========================================================
    # SEARCH
    # =========================================================

    search_query = st.text_input(
        "Explore the knowledge universe",
        placeholder="Search knowledge, courses, technology, science and ideas...",
        key="utvl_home_search"
    )

    if search_query:
        st.session_state.utvl_discovery_query = search_query

        if st.button(
            "Explore search results →",
            key="utvl_home_search_submit"
        ):
            st.session_state.page = "Discover"
            st.rerun()


    # =========================================================
    # KNOWLEDGE CATEGORIES
    # =========================================================

    st.markdown("""
    <div class="utvl-section-title">
        Explore knowledge
    </div>

    <div class="utvl-section-description">
        Discover new perspectives across different fields.
    </div>
    """, unsafe_allow_html=True)

    categories = [
        ("⚛", "Science & Research", "Discover the unknown"),
        ("⌘", "Technology", "Build the future"),
        ("◈", "Business & Finance", "Understand value"),
        ("✦", "Education", "Expand your knowledge"),
        ("◎", "Career Growth", "Develop your potential"),
        ("⬡", "Innovation", "Transform your ideas"),
    ]

    category_cols = st.columns(3)

    for index, (icon, title, description) in enumerate(categories):

        with category_cols[index % 3]:

            st.markdown(f"""
            <div class="utvl-category">

                <div class="utvl-category-icon">
                    {icon}
                </div>

                <h3>{title}</h3>

                <p>{description}</p>

            </div>
            """, unsafe_allow_html=True)

            if st.button(
                f"Explore →",
                key=f"utvl_category_{index}",
                use_container_width=True
            ):
                st.session_state.utvl_selected_category = title
                st.session_state.page = "Discover"
                st.rerun()


    # =========================================================
    # FEATURED DISCOVERIES
    # =========================================================

    st.markdown("""
    <div class="utvl-section-title">
        Featured discoveries
    </div>

    <div class="utvl-section-description">
        Knowledge and ideas worth exploring.
    </div>
    """, unsafe_allow_html=True)

    featured = [
        {
            "image": "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=900",
            "tag": "SCIENCE & RESEARCH",
            "title": "Understanding the Universe",
            "description": "Explore galaxies, cosmic evolution and the mysteries of space."
        },
        {
            "image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900",
            "tag": "ARTIFICIAL INTELLIGENCE",
            "title": "The Next Era of AI",
            "description": "Discover the technologies shaping intelligent systems."
        },
        {
            "image": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",
            "tag": "TECHNOLOGY",
            "title": "Inside Modern Computing",
            "description": "Explore the hardware and systems powering our world."
        }
    ]

    feature_cols = st.columns(3)

    for index, item in enumerate(featured):

        with feature_cols[index]:

            st.markdown(f"""
            <div class="utvl-feature">

                <img
                    src="{item['image']}"
                    loading="lazy"
                >

                <div class="utvl-feature-content">

                    <div class="utvl-feature-tag">
                        {item['tag']}
                    </div>

                    <h3>{item['title']}</h3>

                    <p>{item['description']}</p>

                </div>

            </div>
            """, unsafe_allow_html=True)

            if st.button(
                "Explore discovery →",
                key=f"utvl_feature_{index}",
                use_container_width=True
            ):
                st.session_state.utvl_selected_feature = item["title"]
                st.session_state.page = "Discover"
                st.rerun()


    # =========================================================
    # FOOTER
    # =========================================================

    st.markdown("""
    <div style="
        text-align:center;
        padding:45px 10px 15px 10px;
        margin-top:35px;
        border-top:1px solid rgba(185,161,255,.12);
        color:#777F91;
        font-size:10px;
        letter-spacing:2px;
    ">
        UT-VL · USE OF TIME FOR VALUE OF LIFE
        <br><br>
        THINK BEYOND. BUILD WITHOUT LIMITS.
    </div>
    """, unsafe_allow_html=True)

