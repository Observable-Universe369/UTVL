
#IONEX Library
from pathlib import Path
import zipfile
import shutil
import hashlib
import re
from bs4 import BeautifulSoup
from ebooklib import epub

#---------------------------------------------------------------------------------
#LIBRRY UI IMPORTS
#---------------------------------------------------------------------------------

import streamlit as st
import streamlit.components.v1 as components

# ============================================================
# IONEX LIBRARY — COMPLETE CUSTOM UI
# Single-file HTML + CSS + JavaScript interface
# ============================================================

def render_ionex_library():

    html_code = r"""
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>IONEX Library</title>

<style>

/* =========================================================
   1. DESIGN SYSTEM
========================================================= */

:root {
    --bg: #070910;
    --surface: #0D1422;
    --surface2: #111B2D;
    --surface3: #17243A;
    --border: rgba(160,180,220,.13);
    --text: #F1F3FC;
    --muted: #929DB7;
    --cyan: #67E8F9;
    --blue: #7798FF;
    --violet: #B9A1FF;
    --radius: 17px;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    background:
        radial-gradient(
            ellipse at 15% 0%,
            rgba(103,232,249,.055),
            transparent 35%
        ),
        radial-gradient(
            ellipse at 90% 15%,
            rgba(119,152,255,.07),
            transparent 35%
        ),
        var(--bg);

    color: var(--text);
    font-family: Inter, -apple-system,
                 BlinkMacSystemFont, "Segoe UI", sans-serif;

    min-height: 100vh;
    overflow-x: hidden;
}

button, input, textarea, select {
    font: inherit;
}

button {
    cursor: pointer;
}

/* =========================================================
   2. APPLICATION LAYOUT
========================================================= */

.app {
    max-width: 1550px;
    margin: auto;
    padding: 0 42px 60px;
}

.topbar {
    height: 82px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
    position: relative;
    gap: 20px;
}

.brand {
    font-size: 25px;
    font-weight: 850;
    letter-spacing: 3px;
    white-space: nowrap;
}

.brand span {
    color: var(--cyan);
}

.brand-sub {
    font-size: 9px;
    color: var(--muted);
    letter-spacing: 2px;
    margin-top: 5px;
}

.top-actions {
    display: flex;
    align-items: center;
    gap: 20px;
}

.icon-action {
    border: 1px solid var(--border);
    color: var(--muted);
    background: var(--surface);
    padding: 10px 13px;
    border-radius: 11px;
    transition: .2s;
}

.icon-action:hover {
    color: var(--cyan);
    border-color: var(--cyan);
}

.profile-avatar {
    width: 39px;
    height: 39px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: linear-gradient(135deg,#526FE9,#A58BFF);
    color: white;
    font-weight: 750;
    cursor: pointer;
}

/* =========================================================
   3. NAVIGATION
========================================================= */

.navigation {
    display: flex;
    align-items: center;
    gap: 29px;
    overflow-x: auto;
    padding: 21px 0;
    border-bottom: 1px solid var(--border);
    scrollbar-width: none;
}

.navigation::-webkit-scrollbar {
    display: none;
}

.nav-item {
    background: none;
    border: none;
    color: var(--muted);
    white-space: nowrap;
    font-size: 13px;
    font-weight: 600;
    padding: 5px 0 9px;
    position: relative;
    transition: .2s;
}

.nav-item:hover,
.nav-item.active {
    color: var(--cyan);
}

.nav-item.active::after {
    content: "";
    position: absolute;
    bottom: -22px;
    left: 0;
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg,var(--cyan),var(--violet));
}

/* =========================================================
   4. GENERAL COMPONENTS
========================================================= */

.page {
    display: none;
    padding-top: 39px;
    animation: appear .3s ease;
}

.page.active {
    display: block;
}

@keyframes appear {
    from {
        opacity: 0;
        transform: translateY(7px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.eyebrow {
    font-size: 10px;
    letter-spacing: 2.5px;
    color: var(--cyan);
    font-weight: 750;
    margin-bottom: 12px;
}

.heading {
    font-size: clamp(27px,3vw,38px);
    font-weight: 760;
    letter-spacing: -1.3px;
    line-height: 1.2;
}

.description {
    font-size: 14px;
    color: var(--muted);
    line-height: 1.8;
    margin-top: 10px;
    max-width: 650px;
}

.section {
    margin-top: 42px;
}

.section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 19px;
}

.section-title {
    font-size: 18px;
    font-weight: 700;
}

.section-subtitle {
    font-size: 12px;
    color: var(--muted);
    margin-top: 6px;
}

.text-link {
    background: none;
    border: none;
    color: var(--cyan);
    font-size: 12px;
    font-weight: 650;
}

.text-link:hover {
    color: var(--violet);
}

/* =========================================================
   5. CARDS
========================================================= */

.card {
    background: linear-gradient(
        145deg,
        rgba(20,29,48,.96),
        rgba(11,17,30,.98)
    );

    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 21px;
    transition: .25s;
}

.card:hover {
    border-color: rgba(103,232,249,.4);
    transform: translateY(-3px);
}

.stat-grid {
    display: grid;
    grid-template-columns: repeat(4,1fr);
    gap: 15px;
    margin-top: 32px;
}

.stat-label {
    font-size: 12px;
    color: var(--muted);
}

.stat-value {
    font-size: 28px;
    font-weight: 780;
    margin: 16px 0 5px;
}

.stat-caption {
    font-size: 11px;
    color: var(--muted);
}

.layout-two {
    display: grid;
    grid-template-columns: 1.55fr 1fr;
    gap: 19px;
}

.layout-three {
    display: grid;
    grid-template-columns: repeat(3,1fr);
    gap: 17px;
}

.layout-four {
    display: grid;
    grid-template-columns: repeat(4,1fr);
    gap: 17px;
}

/* =========================================================
   6. SEARCH
========================================================= */

.search-box {
    display: flex;
    align-items: center;
    gap: 12px;
    background: var(--surface);
    border: 1px solid var(--border);
    padding: 14px 17px;
    border-radius: 13px;
    margin-top: 26px;
}

.search-box input {
    background: transparent;
    outline: none;
    border: none;
    color: var(--text);
    width: 100%;
    font-size: 13px;
}

.search-box input::placeholder {
    color: #74819C;
}

/* =========================================================
   7. BOOK CARDS
========================================================= */

.book-grid {
    display: grid;
    grid-template-columns: repeat(4,minmax(0,1fr));
    gap: 20px;
}

.book-card {
    cursor: pointer;
    min-width: 0;
}

.book-cover {
    height: 205px;
    border-radius: 12px;
    padding: 17px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    position: relative;
    border: 1px solid rgba(180,200,255,.2);
    background:
        radial-gradient(circle at 90% 10%,rgba(103,232,249,.23),transparent 40%),
        linear-gradient(145deg,#183B59,#25254A,#101727);
}

.book-cover::after {
    content: "";
    position: absolute;
    width: 130px;
    height: 130px;
    right: -45px;
    bottom: -50px;
    border: 1px solid rgba(255,255,255,.15);
    border-radius: 50%;
    box-shadow: 0 0 0 17px rgba(255,255,255,.025),
                0 0 0 35px rgba(255,255,255,.02);
}

.book-card:nth-child(3n+2) .book-cover {
    background: linear-gradient(145deg,#34305F,#182C4A,#101727);
}

.book-card:nth-child(3n+3) .book-cover {
    background: linear-gradient(145deg,#174C51,#202B49,#101727);
}

.book-category {
    font-size: 9px;
    color: #9DEBFA;
    letter-spacing: 1.5px;
    text-transform: uppercase;
}

.book-title {
    font-size: 17px;
    font-weight: 760;
    line-height: 1.35;
    max-width: 90%;
    position: relative;
    z-index: 1;
}

.book-author {
    font-size: 10px;
    color: #B8C6DC;
    margin-top: 9px;
}

.book-info {
    padding: 13px 2px;
}

.book-info h3 {
    font-size: 14px;
    font-weight: 650;
}

.book-info p {
    font-size: 11px;
    color: var(--muted);
    margin-top: 7px;
}

/* =========================================================
   8. PROGRESS
========================================================= */

.progress-track {
    height: 6px;
    border-radius: 20px;
    background: #202B40;
    overflow: hidden;
    margin-top: 13px;
}

.progress-fill {
    height: 100%;
    width: 0%;
    border-radius: inherit;
    background: linear-gradient(
        90deg,var(--cyan),var(--blue),var(--violet)
    );
}

.goal-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    margin-top: 18px;
    color: var(--muted);
}

/* =========================================================
   9. LEARNING PATHS
========================================================= */

.learning-card {
    cursor: pointer;
    min-height: 170px;
}

.learning-icon {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: rgba(103,232,249,.09);
    color: var(--cyan);
    font-size: 20px;
    margin-bottom: 19px;
}

.learning-card h3 {
    font-size: 15px;
}

.learning-card p {
    font-size: 11px;
    color: var(--muted);
    line-height: 1.7;
    margin-top: 9px;
}

.lesson-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    border-bottom: 1px solid var(--border);
    padding: 17px 4px;
}

.lesson-row:last-child {
    border-bottom: none;
}

.lesson-name {
    font-size: 13px;
    font-weight: 600;
}

.lesson-meta {
    color: var(--muted);
    font-size: 11px;
    margin-top: 5px;
}

/* =========================================================
   10. READER
========================================================= */

.reader-toolbar {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 23px;
}

.reader-control {
    background: var(--surface2);
    border: 1px solid var(--border);
    color: var(--muted);
    border-radius: 9px;
    padding: 9px 13px;
    font-size: 11px;
}

.reader-content {
    max-width: 820px;
    margin: 35px auto;
    padding: 35px;
    color: #DCE4F4;
    line-height: 2;
    font-size: 18px;
    min-height: 400px;
}

.reader-content h2 {
    font-size: 29px;
    line-height: 1.4;
    margin-bottom: 25px;
}

.reader-content p {
    margin-bottom: 22px;
    color: inherit;
}

/* =========================================================
   11. STUDY TOOLS
========================================================= */

.tool-card {
    min-height: 155px;
    cursor: pointer;
}

.tool-card h3 {
    font-size: 14px;
    margin: 13px 0 8px;
}

.tool-card p {
    font-size: 11px;
    color: var(--muted);
    line-height: 1.6;
}

.tool-symbol {
    color: var(--cyan);
    font-size: 22px;
}

.workspace-input {
    width: 100%;
    padding: 14px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 11px;
    color: var(--text);
    outline: none;
    margin-top: 13px;
}

.workspace-input:focus {
    border-color: var(--cyan);
}

textarea.workspace-input {
    min-height: 150px;
    resize: vertical;
}

/* =========================================================
   12. AI ASSISTANT
========================================================= */

.assistant-panel {
    max-width: 900px;
    margin: 30px auto;
}

.assistant-welcome {
    text-align: center;
    padding: 60px 15px;
}

.assistant-orb {
    width: 68px;
    height: 68px;
    margin: auto auto 25px;
    border-radius: 50%;
    background: linear-gradient(135deg,#55D8FF,#8874FF);
    box-shadow: 0 0 40px rgba(103,232,249,.18);
}

.assistant-welcome h2 {
    font-size: 26px;
}

.assistant-welcome p {
    color: var(--muted);
    font-size: 13px;
    margin-top: 10px;
}

.assistant-composer {
    border: 1px solid var(--border);
    background: var(--surface);
    border-radius: 16px;
    padding: 15px;
}

.assistant-composer textarea {
    background: transparent;
    border: none;
    color: var(--text);
    outline: none;
    resize: vertical;
    width: 100%;
    min-height: 75px;
}

.assistant-send {
    background: linear-gradient(100deg,#526FE9,#7965D5);
    color: white;
    border: none;
    padding: 10px 17px;
    border-radius: 9px;
    font-size: 12px;
}

/* =========================================================
   13. GAMIFICATION
========================================================= */

.xp-panel {
    background:
        radial-gradient(circle at 90% 0%,rgba(185,161,255,.19),transparent 45%),
        linear-gradient(120deg,#14243B,#15182F);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 29px;
}

.xp-number {
    font-size: 39px;
    font-weight: 800;
    margin: 12px 0;
}

.achievement {
    text-align: center;
    min-height: 150px;
}

.achievement-icon {
    font-size: 30px;
    margin-bottom: 17px;
}

.achievement h3 {
    font-size: 13px;
}

.achievement p {
    color: var(--muted);
    font-size: 10px;
    margin-top: 8px;
}

/* =========================================================
   14. MODALS AND OVERLAYS
========================================================= */

.overlay {
    display: none;
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,.75);
    backdrop-filter: blur(9px);
    z-index: 100;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.overlay.open {
    display: flex;
}

.modal {
    background: #101929;
    border: 1px solid var(--border);
    border-radius: 19px;
    width: 100%;
    max-width: 550px;
    padding: 27px;
    max-height: 85vh;
    overflow-y: auto;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 22px;
}

.modal-close {
    background: none;
    border: none;
    color: var(--muted);
    font-size: 22px;
}

.toast {
    position: fixed;
    bottom: 25px;
    right: 25px;
    background: #14243B;
    border: 1px solid var(--border);
    border-radius: 11px;
    padding: 14px 20px;
    color: var(--cyan);
    font-size: 12px;
    display: none;
    z-index: 200;
}

/* =========================================================
   15. FOOTER
========================================================= */

.footer {
    border-top: 1px solid var(--border);
    margin-top: 65px;
    padding: 25px 0;
    color: var(--muted);
    font-size: 10px;
    display: flex;
    justify-content: space-between;
    gap: 15px;
}

/* =========================================================
   16. RESPONSIVE DESIGN
========================================================= */

@media(max-width:1050px) {
    .app {
        padding-left: 25px;
        padding-right: 25px;
    }

    .book-grid,
    .layout-four {
        grid-template-columns: repeat(2,1fr);
    }

    .stat-grid {
        grid-template-columns: repeat(2,1fr);
    }
}

@media(max-width:700px) {
    .app {
        padding: 0 17px 35px;
    }

    .topbar {
        height: 72px;
    }

    .navigation {
        gap: 22px;
    }

    .layout-two,
    .layout-three {
        grid-template-columns: 1fr;
    }

    .book-grid,
    .layout-four {
        grid-template-columns: repeat(2,minmax(0,1fr));
        gap: 13px;
    }

    .stat-grid {
        gap: 10px;
    }

    .stat-value {
        font-size: 23px;
    }

    .book-cover {
        height: 175px;
        padding: 13px;
    }

    .book-title {
        font-size: 14px;
    }

    .reader-content {
        padding: 15px;
        font-size: 16px;
    }

    .top-actions {
        gap: 9px;
    }

    .footer {
        flex-direction: column;
    }
}

</style>
</head>

<body>

<div class="app">

<!-- =====================================================
     HEADER
====================================================== -->

<header class="topbar">

    <div>
        <div class="brand">IONEX<span>.</span></div>
        <div class="brand-sub">KNOWLEDGE & LEARNING ENVIRONMENT</div>
    </div>

    <div class="top-actions">

        <button class="icon-action" data-action="search"
                aria-label="Search">⌕</button>

        <button class="icon-action" data-page="notifications"
                aria-label="Notifications">♧</button>

        <div class="profile-avatar" data-page="profile">I</div>

    </div>

</header>

<!-- =====================================================
     NAVIGATION
====================================================== -->

<nav class="navigation" id="navigation">

    <button class="nav-item active" data-page="overview">Overview</button>
    <button class="nav-item" data-page="learn">Learn</button>
    <button class="nav-item" data-page="books">My Books</button>
    <button class="nav-item" data-page="discover">Discover</button>
    <button class="nav-item" data-page="research">Research</button>
    <button class="nav-item" data-page="tools">Study Tools</button>
    <button class="nav-item" data-page="assistant">AI Assistant</button>
    <button class="nav-item" data-page="progress">Progress</button>

</nav>

<!-- =====================================================
     OVERVIEW
====================================================== -->

<main>

<section class="page active" id="overview">

    <div class="eyebrow">YOUR KNOWLEDGE ENVIRONMENT</div>

    <h1 class="heading">Expand your knowledge.</h1>

    <p class="description">
        A connected environment for reading, learning,
        research, exploration and intellectual growth.
    </p>

    <div class="search-box" id="mainSearch">
        <span>⌕</span>
        <input id="globalSearch"
               placeholder="Search books, topics, courses and research...">
    </div>

    <div class="stat-grid">

        <div class="card">
            <div class="stat-label">Books in Library</div>
            <div class="stat-value">—</div>
            <div class="stat-caption">Your reading collection</div>
        </div>

        <div class="card">
            <div class="stat-label">Learning Progress</div>
            <div class="stat-value">—</div>
            <div class="stat-caption">Verified learning activity</div>
        </div>

        <div class="card">
            <div class="stat-label">Learning XP</div>
            <div class="stat-value">—</div>
            <div class="stat-caption">Earned experience points</div>
        </div>

        <div class="card">
            <div class="stat-label">Achievements</div>
            <div class="stat-value">—</div>
            <div class="stat-caption">Your milestones</div>
        </div>

    </div>

    <div class="section layout-two">

        <div>

            <div class="section-header">
                <div>
                    <div class="section-title">Continue your journey</div>
                    <div class="section-subtitle">
                        Return to your ongoing reading and learning.
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="eyebrow">READING SPACE</div>
                <h3>Continue Reading</h3>
                <p class="description">
                    Your last opened book and reading position
                    will appear here.
                </p>
                <div class="goal-row">
                    <span>Reading progress</span>
                    <span>—</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill"></div>
                </div>
                <div style="margin-top:20px">
                    <button class="text-link" data-page="books">
                        Explore My Books →
                    </button>
                </div>
            </div>

            <div class="card" style="margin-top:15px">
                <div class="eyebrow">LEARNING SPACE</div>
                <h3>Continue Learning</h3>
                <p class="description">
                    Your active course, current module and
                    next lesson will appear here.
                </p>
                <div style="margin-top:20px">
                    <button class="text-link" data-page="learn">
                        Enter Learning Hub →
                    </button>
                </div>
            </div>

        </div>

        <div>

            <div class="section-header">
                <div class="section-title">Daily Learning</div>
            </div>

            <div class="card">
                <div class="eyebrow">DAILY GOAL</div>
                <h3>Your learning target</h3>
                <div class="goal-row">
                    <span>Completed activity</span>
                    <span>—</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill"></div>
                </div>
            </div>

            <div class="card" style="margin-top:15px">
                <div class="section-title">Recent Activity</div>
                <p class="description">
                    Your latest reading, lessons, revisions
                    and assessments will appear here.
                </p>
            </div>

        </div>

    </div>

    <div class="section">
        <div class="section-header">
            <div>
                <div class="section-title">Explore Knowledge</div>
                <div class="section-subtitle">
                    Explore different domains of knowledge.
                </div>
            </div>
            <button class="text-link" data-page="discover">Explore all →</button>
        </div>

        <div class="layout-four">

            <div class="card learning-card" data-page="discover">
                <div class="learning-icon">⌘</div>
                <h3>Artificial Intelligence</h3>
                <p>Machine learning, deep learning and intelligent systems.</p>
            </div>

            <div class="card learning-card" data-page="discover">
                <div class="learning-icon">◈</div>
                <h3>Physics & Quantum Science</h3>
                <p>Explore the fundamental laws of nature.</p>
            </div>

            <div class="card learning-card" data-page="discover">
                <div class="learning-icon">⌬</div>
                <h3>Computer Science</h3>
                <p>Computing, algorithms and software engineering.</p>
            </div>

            <div class="card learning-card" data-page="discover">
                <div class="learning-icon">◇</div>
                <h3>Engineering</h3>
                <p>Technology, systems and practical innovation.</p>
            </div>

        </div>
    </div>

</section>

<!-- =====================================================
     LEARN
====================================================== -->

<section class="page" id="learn">

    <div class="eyebrow">LEARNING HUB</div>
    <h1 class="heading">Learn with structure.</h1>
    <p class="description">
        Move from learning paths to courses, modules,
        topics and individual lessons.
    </p>

    <div class="search-box">
        <span>⌕</span>
        <input placeholder="Search courses and learning programmes...">
    </div>

    <div class="section-header section">
        <div>
            <div class="section-title">My Learning</div>
            <div class="section-subtitle">
                Your enrolled courses and learning paths.
            </div>
        </div>
    </div>

    <div class="layout-three">

        <div class="card learning-card">
            <div class="learning-icon">⌘</div>
            <h3>Course Workspace</h3>
            <p>Access your courses, modules, topics and lessons.</p>
            <div style="margin-top:20px">
                <button class="text-link" data-page="course">Open workspace →</button>
            </div>
        </div>

        <div class="card learning-card">
            <div class="learning-icon">◈</div>
            <h3>Learning Paths</h3>
            <p>Follow structured sequences of knowledge and skills.</p>
        </div>

        <div class="card learning-card">
            <div class="learning-icon">◎</div>
            <h3>Explore Courses</h3>
            <p>Discover programmes across different knowledge domains.</p>
        </div>

    </div>

    <div class="section">
        <div class="section-title">Course Structure</div>
        <div class="section-subtitle">
            A connected learning hierarchy.
        </div>

        <div class="card" style="margin-top:18px">
            <div class="lesson-row">
                <div>
                    <div class="lesson-name">01 — Courses</div>
                    <div class="lesson-meta">Structured learning programmes</div>
                </div>
                <button class="text-link" data-page="course">Explore →</button>
            </div>

            <div class="lesson-row">
                <div>
                    <div class="lesson-name">02 — Modules</div>
                    <div class="lesson-meta">Organized sections within courses</div>
                </div>
                <button class="text-link" data-page="course">Explore →</button>
            </div>

            <div class="lesson-row">
                <div>
                    <div class="lesson-name">03 — Topics</div>
                    <div class="lesson-meta">Individual concepts and subjects</div>
                </div>
                <button class="text-link" data-page="course">Explore →</button>
            </div>

            <div class="lesson-row">
                <div>
                    <div class="lesson-name">04 — Lessons</div>
                    <div class="lesson-meta">Detailed learning content</div>
                </div>
                <button class="text-link" data-page="lesson">Explore →</button>
            </div>
        </div>
    </div>

</section>

<!-- =====================================================
     COURSE WORKSPACE
====================================================== -->

<section class="page" id="course">

    <div class="eyebrow">COURSE WORKSPACE</div>
    <h1 class="heading">Your learning structure.</h1>
    <p class="description">
        Navigate through modules, topics and lessons.
    </p>

    <div class="section">
        <div class="section-title">Course Modules</div>

        <div class="card" style="margin-top:17px">

            <div class="lesson-row">
                <div>
                    <div class="lesson-name">Module 01</div>
                    <div class="lesson-meta">Module content will load here.</div>
                </div>
                <button class="text-link" data-page="lesson">Open →</button>
            </div>

            <div class="lesson-row">
                <div>
                    <div class="lesson-name">Module 02</div>
                    <div class="lesson-meta">Module content will load here.</div>
                </div>
                <button class="text-link" data-page="lesson">Open →</button>
            </div>

            <div class="lesson-row">
                <div>
                    <div class="lesson-name">Module 03</div>
                    <div class="lesson-meta">Module content will load here.</div>
                </div>
                <button class="text-link" data-page="lesson">Open →</button>
            </div>

        </div>
    </div>

    <div class="section layout-two">

        <div class="card">
            <div class="section-title">Topics</div>
            <p class="description">
                Individual topics belonging to the selected module.
            </p>
        </div>

        <div class="card">
            <div class="section-title">Learning Resources</div>
            <p class="description">
                Supporting materials, references and related resources.
            </p>
        </div>

    </div>

</section>

<!-- =====================================================
     LESSON READER
====================================================== -->

<section class="page" id="lesson">

    <div class="eyebrow">LESSON READER</div>
    <h1 class="heading">Explore the concept.</h1>
    <p class="description">
        A focused environment for understanding individual lessons.
    </p>

    <div class="section layout-two">

        <div class="card">
            <div class="section-title">Lesson Content</div>
            <p class="description">
                Lesson text, illustrations, diagrams,
                examples and code will be rendered here.
            </p>
        </div>

        <div class="card">
            <div class="section-title">Lesson Information</div>
            <p class="description">
                Course, module, topic and learning status.
            </p>
        </div>

    </div>

    <div class="section card">
        <div class="section-title">Learning Resources</div>
        <p class="description">
            References, supplementary materials and related content.
        </p>
    </div>

    <div class="section">
        <button class="text-link" data-page="course">← Back to course</button>
    </div>

</section>

<!-- =====================================================
     MY BOOKS
====================================================== -->

<section class="page" id="books">

    <div class="eyebrow">PERSONAL KNOWLEDGE COLLECTION</div>
    <h1 class="heading">Your Library.</h1>
    <p class="description">
        Your books, organized reading collection and knowledge resources.
    </p>

    <div class="search-box">
        <span>⌕</span>
        <input id="bookSearch" placeholder="Search by title, author or subject...">
    </div>

    <div class="section-header section">
        <div class="section-title">Your Books</div>
        <button class="text-link" data-action="import">
            + Import Book
        </button>
    </div>

    <div class="filter-row" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:22px">

        <button class="reader-control active" data-filter="all">All Books</button>
        <button class="reader-control" data-filter="reading">Currently Reading</button>
        <button class="reader-control" data-filter="completed">Completed</button>
        <button class="reader-control" data-filter="unread">Unread</button>
        <button class="reader-control" data-page="collections">Collections</button>

    </div>

    <div class="book-grid" id="bookGrid">

        <article class="book-card" data-status="unread" data-search="artificial intelligence technology">
            <div class="book-cover">
                <div class="book-category">Technology</div>
                <div>
                    <div class="book-title">Artificial Intelligence</div>
                    <div class="book-author">Knowledge Collection</div>
                </div>
            </div>
            <div class="book-info">
                <h3>Artificial Intelligence</h3>
                <p>Author information pending</p>
            </div>
        </article>

        <article class="book-card" data-status="unread" data-search="quantum mechanics physics">
            <div class="book-cover">
                <div class="book-category">Physics</div>
                <div>
                    <div class="book-title">Quantum Mechanics</div>
                    <div class="book-author">Knowledge Collection</div>
                </div>
            </div>
            <div class="book-info">
                <h3>Quantum Mechanics</h3>
                <p>Author information pending</p>
            </div>
        </article>

        <article class="book-card" data-status="unread" data-search="computer science">
            <div class="book-cover">
                <div class="book-category">Computing</div>
                <div>
                    <div class="book-title">Computer Science</div>
                    <div class="book-author">Knowledge Collection</div>
                </div>
            </div>
            <div class="book-info">
                <h3>Computer Science</h3>
                <p>Author information pending</p>
            </div>
        </article>

        <article class="book-card" data-status="unread" data-search="modern physics">
            <div class="book-cover">
                <div class="book-category">Science</div>
                <div>
                    <div class="book-title">Modern Physics</div>
                    <div class="book-author">Knowledge Collection</div>
                </div>
            </div>
            <div class="book-info">
                <h3>Modern Physics</h3>
                <p>Author information pending</p>
            </div>
        </article>

    </div>

    <div class="section card">
        <div class="section-title">Reading Collections</div>
        <p class="description">
            Organize your books by subject, interest and personal collections.
        </p>
        <button class="text-link" data-page="collections">Explore Collections →</button>
    </div>

</section>

<!-- =====================================================
     READING ROOM
====================================================== -->

<section class="page" id="reader">

    <div class="eyebrow">IONEX READING ROOM</div>
    <h1 class="heading">Immerse yourself in knowledge.</h1>

    <p class="description">
        A focused reading environment designed for uninterrupted reading.
    </p>

    <div class="section card">

        <div class="reader-toolbar">

            <div style="display:flex;gap:9px;flex-wrap:wrap">
                <button class="reader-control" data-action="toc">Contents</button>
                <button class="reader-control" data-action="bookmark">Bookmark</button>
                <button class="reader-control" data-action="highlight">Highlight</button>
            </div>

            <div style="display:flex;gap:9px">
                <button class="reader-control" data-action="font-down">A−</button>
                <button class="reader-control" data-action="font-up">A+</button>
                <button class="reader-control" data-action="reader-theme">Appearance</button>
            </div>

        </div>

        <div class="reader-content" id="readerContent">

            <div class="eyebrow">SELECTED BOOK</div>

            <h2>Your reading space.</h2>

            <p>
                Your selected EPUB chapter will be displayed here.
                The reading engine will provide structured content,
                chapter navigation and reading controls.
            </p>

            <p>
                Bookmarks, annotations, highlights and reading
                position will be connected to the Library backend.
            </p>

        </div>

        <div class="reader-toolbar">
            <button class="reader-control" data-action="previous-chapter">
                ← Previous Chapter
            </button>
            <button class="reader-control" data-action="next-chapter">
                Next Chapter →
            </button>
        </div>

    </div>

</section>

<!-- =====================================================
     DISCOVER
====================================================== -->

<section class="page" id="discover">

    <div class="eyebrow">KNOWLEDGE DISCOVERY</div>
    <h1 class="heading">Explore new knowledge.</h1>

    <p class="description">
        Discover books, courses, research, ideas and educational resources.
    </p>

    <div class="search-box">
        <span>⌕</span>
        <input placeholder="Search the knowledge universe...">
    </div>

    <div class="section">
        <div class="section-title">Knowledge Domains</div>
    </div>

    <div class="layout-four section">

        <div class="card learning-card"><div class="learning-icon">⌘</div><h3>Artificial Intelligence</h3><p>AI, ML and intelligent systems.</p></div>
        <div class="card learning-card"><div class="learning-icon">◈</div><h3>Physics & Quantum Science</h3><p>Quantum mechanics and cosmology.</p></div>
        <div class="card learning-card"><div class="learning-icon">⌬</div><h3>Mathematics</h3><p>Mathematical foundations.</p></div>
        <div class="card learning-card"><div class="learning-icon">◇</div><h3>Engineering</h3><p>Engineering and technology.</p></div>
        <div class="card learning-card"><div class="learning-icon">◎</div><h3>Business & Finance</h3><p>Economics and financial knowledge.</p></div>
        <div class="card learning-card"><div class="learning-icon">⌗</div><h3>Research & Science</h3><p>Scientific discoveries and research.</p></div>
        <div class="card learning-card"><div class="learning-icon">◉</div><h3>Career & Skills</h3><p>Professional development.</p></div>
        <div class="card learning-card"><div class="learning-icon">✧</div><h3>Innovation & Ideas</h3><p>Explore emerging concepts.</p></div>

    </div>

    <div class="section card">
        <div class="section-title">Research Library</div>
        <p class="description">
            Explore approved research papers, references and scientific materials.
        </p>
        <button class="text-link" data-page="research">Open Research →</button>
    </div>

</section>

<!-- =====================================================
     RESEARCH
====================================================== -->

<section class="page" id="research">

    <div class="eyebrow">RESEARCH WORKSPACE</div>
    <h1 class="heading">Investigate ideas.</h1>
    <p class="description">
        A structured space for research materials, references,
        observations and projects.
    </p>

    <div class="layout-three section">

        <div class="card learning-card">
            <div class="learning-icon">⌕</div>
            <h3>Research Library</h3>
            <p>Discover approved research resources and papers.</p>
        </div>

        <div class="card learning-card">
            <div class="learning-icon">▤</div>
            <h3>My Research</h3>
            <p>Organize research projects and observations.</p>
        </div>

        <div class="card learning-card">
            <div class="learning-icon">⌗</div>
            <h3>References</h3>
            <p>Manage references and citations.</p>
        </div>

    </div>

    <div class="section card">
        <div class="section-title">Research Workspace</div>

        <input class="workspace-input" placeholder="Research title">

        <textarea class="workspace-input"
                  placeholder="Research observations and findings..."></textarea>

        <p class="description">
            Research persistence and reference management
            will be connected to the backend.
        </p>
    </div>

</section>

<!-- =====================================================
     STUDY TOOLS
====================================================== -->

<section class="page" id="tools">

    <div class="eyebrow">STUDY WORKSPACE</div>
    <h1 class="heading">Tools for deeper understanding.</h1>
    <p class="description">
        Capture, organize, revise and strengthen your knowledge.
    </p>

    <div class="layout-three section">

        <div class="card tool-card" data-tool="Notes">
            <div class="tool-symbol">▤</div>
            <h3>Notes</h3>
            <p>Capture ideas and organize your understanding.</p>
        </div>

        <div class="card tool-card" data-tool="Bookmarks">
            <div class="tool-symbol">◇</div>
            <h3>Bookmarks</h3>
            <p>Save important books, lessons and passages.</p>
        </div>

        <div class="card tool-card" data-tool="Highlights">
            <div class="tool-symbol">✧</div>
            <h3>Highlights</h3>
            <p>Preserve important information while reading.</p>
        </div>

        <div class="card tool-card" data-tool="Flashcards">
            <div class="tool-symbol">▧</div>
            <h3>Flashcards</h3>
            <p>Practice recall and strengthen memory.</p>
        </div>

        <div class="card tool-card" data-tool="Quizzes">
            <div class="tool-symbol">◎</div>
            <h3>Quizzes</h3>
            <p>Assess your understanding of concepts.</p>
        </div>

        <div class="card tool-card" data-tool="Revision">
            <div class="tool-symbol">⟳</div>
            <h3>Revision</h3>
            <p>Review concepts and revisit learning materials.</p>
        </div>

    </div>

    <div class="section card" id="toolWorkspace">

        <div class="section-title" id="toolTitle">Notes Workspace</div>

        <input class="workspace-input"
               id="toolInput"
               placeholder="Title">

        <textarea class="workspace-input"
                  id="toolContent"
                  placeholder="Write your ideas and knowledge..."></textarea>

        <div style="margin-top:16px">
            <button class="text-link" data-action="save-tool">
                Save workspace →
            </button>
        </div>

    </div>

</section>

<!-- =====================================================
     AI ASSISTANT
====================================================== -->

<section class="page" id="assistant">

    <div class="eyebrow">IONEX INTELLIGENCE</div>
    <h1 class="heading">Understand beyond the lesson.</h1>
    <p class="description">
        Explore concepts and deepen your understanding
        with contextual AI assistance.
    </p>

    <div class="assistant-panel">

        <div class="assistant-welcome">

            <div class="assistant-orb"></div>

            <h2>Your knowledge companion.</h2>

            <p>
                Ask questions, explore ideas and connect concepts.
            </p>

        </div>

        <div class="card">

            <label class="stat-label">Knowledge Context</label>

            <select class="workspace-input" id="assistantContext">
                <option>General Knowledge</option>
                <option>Current Book</option>
                <option>Current Lesson</option>
                <option>Selected Research</option>
            </select>

            <label class="stat-label" style="display:block;margin-top:20px">
                Assistant Mode
            </label>

            <select class="workspace-input" id="assistantMode">
                <option>Explain a Concept</option>
                <option>Summarize</option>
                <option>Ask Questions</option>
                <option>Compare Concepts</option>
                <option>Practice & Revision</option>
                <option>Step-by-Step Learning</option>
            </select>

        </div>

        <div class="assistant-composer" style="margin-top:18px">

            <textarea id="assistantQuestion"
                      placeholder="What would you like to understand?"></textarea>

            <div style="display:flex;justify-content:flex-end">
                <button class="assistant-send" data-action="ask-ai">
                    Send Question →
                </button>
            </div>

        </div>

    </div>

</section>

<!-- =====================================================
     PROGRESS CENTER
====================================================== -->

<section class="page" id="progress">

    <div class="eyebrow">PROGRESS CENTER</div>
    <h1 class="heading">Measure your growth.</h1>
    <p class="description">
        Track meaningful reading, learning, practice and mastery.
    </p>

    <div class="section xp-panel">

        <div class="eyebrow">YOUR LEARNING EXPERIENCE</div>

        <div class="xp-number">— XP</div>

        <p class="description">
            Your verified learning experience points.
        </p>

        <div class="goal-row">
            <span>Next achievement</span>
            <span>—</span>
        </div>

        <div class="progress-track">
            <div class="progress-fill"></div>
        </div>

    </div>

    <div class="stat-grid">

        <div class="card">
            <div class="stat-label">Courses Completed</div>
            <div class="stat-value">—</div>
        </div>

        <div class="card">
            <div class="stat-label">Reading Progress</div>
            <div class="stat-value">—</div>
        </div>

        <div class="card">
            <div class="stat-label">Mastery</div>
            <div class="stat-value">—</div>
        </div>

        <div class="card">
            <div class="stat-label">Learning Streak</div>
            <div class="stat-value">—</div>
        </div>

    </div>

    <div class="section">
        <div class="section-title">Achievements</div>
        <div class="section-subtitle">
            Milestones earned through meaningful learning.
        </div>
    </div>

    <div class="layout-four section">

        <div class="card achievement">
            <div class="achievement-icon">✧</div>
            <h3>First Steps</h3>
            <p>Learning milestone</p>
        </div>

        <div class="card achievement">
            <div class="achievement-icon">◈</div>
            <h3>Knowledge Seeker</h3>
            <p>Exploration milestone</p>
        </div>

        <div class="card achievement">
            <div class="achievement-icon">⌘</div>
            <h3>Deep Thinker</h3>
            <p>Mastery milestone</p>
        </div>

        <div class="card achievement">
            <div class="achievement-icon">◎</div>
            <h3>Consistency</h3>
            <p>Learning milestone</p>
        </div>

    </div>

    <div class="section card">
        <div class="section-title">Learning Analytics</div>
        <p class="description">
            Your learning activity, assessment results,
            reading statistics and mastery trends.
        </p>
    </div>

</section>

<!-- =====================================================
     COLLECTIONS
====================================================== -->

<section class="page" id="collections">

    <div class="eyebrow">PERSONAL ORGANIZATION</div>
    <h1 class="heading">Organize your knowledge.</h1>

    <p class="description">
        Create meaningful collections of books and resources.
    </p>

    <div class="section card">
        <div class="section-title">My Collections</div>
        <p class="description">
            Your saved collections will appear here.
        </p>
        <input class="workspace-input" placeholder="Collection name">
        <textarea class="workspace-input"
                  placeholder="Collection description"></textarea>
        <button class="text-link" data-action="create-collection">
            Create Collection →
        </button>
    </div>

</section>

<!-- =====================================================
     READING HISTORY
====================================================== -->

<section class="page" id="history">

    <div class="eyebrow">READING HISTORY</div>
    <h1 class="heading">Your reading journey.</h1>

    <p class="description">
        Return to previously explored books and chapters.
    </p>

    <div class="section layout-three">
        <div class="card"><h3>Recently Opened</h3><p class="description">Your recent reading sessions.</p></div>
        <div class="card"><h3>Completed Books</h3><p class="description">Your completed reading collection.</p></div>
        <div class="card"><h3>Activity History</h3><p class="description">Your chronological learning activity.</p></div>
    </div>

</section>

<!-- =====================================================
     QUIZ ROOM
====================================================== -->

<section class="page" id="quiz">

    <div class="eyebrow">ASSESSMENT ENVIRONMENT</div>
    <h1 class="heading">Test your understanding.</h1>

    <p class="description">
        Practice concepts through structured assessments.
    </p>

    <div class="section card">

        <label class="stat-label">Assessment Category</label>
        <select class="workspace-input">
            <option>Artificial Intelligence</option>
            <option>Computer Science</option>
            <option>Physics</option>
            <option>Mathematics</option>
            <option>Engineering</option>
        </select>

        <label class="stat-label" style="display:block;margin-top:18px">
            Difficulty
        </label>
        <select class="workspace-input">
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
        </select>

        <div class="section">
            <div class="section-title">Assessment Workspace</div>
            <p class="description">
                Your selected questions and answer interface
                will appear here.
            </p>
        </div>

    </div>

</section>

<!-- =====================================================
     FLASHCARD REVIEW
====================================================== -->

<section class="page" id="flashcards">

    <div class="eyebrow">REVISION ENVIRONMENT</div>
    <h1 class="heading">Strengthen your memory.</h1>

    <p class="description">
        Review knowledge using structured flashcard practice.
    </p>

    <div class="section card">
        <div class="eyebrow">FLASHCARD</div>
        <h2>Review Workspace</h2>
        <p class="description">
            Your next question and its answer will appear here.
        </p>
        <div class="section">
            <button class="text-link" data-action="reveal">
                Reveal Answer →
            </button>
        </div>
    </div>

</section>

<!-- =====================================================
     NOTES LIBRARY
====================================================== -->

<section class="page" id="notes">

    <div class="eyebrow">KNOWLEDGE NOTES</div>
    <h1 class="heading">Your ideas, organized.</h1>

    <p class="description">
        Access notes created across books, lessons and research.
    </p>

    <div class="search-box">
        <span>⌕</span>
        <input placeholder="Search your notes...">
    </div>

    <div class="section card">
        <div class="section-title">Notes Library</div>
        <p class="description">
            Your saved and organized notes will appear here.
        </p>
        <button class="text-link" data-action="new-note">Create New Note →</button>
    </div>

</section>

<!-- =====================================================
     NOTIFICATIONS
====================================================== -->

<section class="page" id="notifications">

    <div class="eyebrow">UPDATES</div>
    <h1 class="heading">Stay informed.</h1>

    <p class="description">
        Learning updates, achievements and Library notifications.
    </p>

    <div class="section layout-three">
        <div class="card"><h3>Learning</h3><p class="description">Course and lesson updates.</p></div>
        <div class="card"><h3>Achievements</h3><p class="description">Achievement notifications.</p></div>
        <div class="card"><h3>System</h3><p class="description">Relevant system updates.</p></div>
    </div>

</section>

<!-- =====================================================
     PROFILE
====================================================== -->

<section class="page" id="profile">

    <div class="eyebrow">LEARNER PROFILE</div>
    <h1 class="heading">Your learning identity.</h1>

    <p class="description">
        Your learning activity and personal preferences.
    </p>

    <div class="section card">
        <div class="profile-avatar">I</div>
        <div class="section-title" style="margin-top:20px">Learner Profile</div>
        <p class="description">
            Authenticated account information will appear here.
        </p>
        <div class="section">
            <button class="text-link" data-page="settings">Profile Settings →</button>
        </div>
    </div>

</section>

<!-- =====================================================
     SETTINGS
====================================================== -->

<section class="page" id="settings">

    <div class="eyebrow">LIBRARY SETTINGS</div>
    <h1 class="heading">Your learning environment.</h1>

    <p class="description">
        Configure your Library reading and learning preferences.
    </p>

    <div class="section layout-two">

        <div class="card">
            <div class="section-title">Reading Preferences</div>

            <label class="stat-label">Appearance</label>
            <select class="workspace-input" id="appearance">
                <option>Dark</option>
                <option>Light</option>
                <option>Sepia</option>
            </select>

            <label class="stat-label" style="display:block;margin-top:18px">
                Font Size
            </label>
            <select class="workspace-input">
                <option>16</option>
                <option selected>18</option>
                <option>20</option>
                <option>22</option>
                <option>24</option>
            </select>
        </div>

        <div class="card">
            <div class="section-title">Learning Preferences</div>
            <p class="description">
                Preferred learning categories and content.
            </p>
        </div>

        <div class="card">
            <div class="section-title">Notifications</div>
            <p class="description">
                Manage learning reminders and achievement updates.
            </p>
        </div>

        <div class="card">
            <div class="section-title">Privacy</div>
            <p class="description">
                Manage your personal learning information and privacy.
            </p>
        </div>

    </div>

</section>

</main>

<!-- =====================================================
     MODAL
====================================================== -->

<div class="overlay" id="modal">

    <div class="modal">

        <div class="modal-header">
            <h3 id="modalTitle">IONEX Library</h3>
            <button class="modal-close" data-action="close-modal">×</button>
        </div>

        <div id="modalBody"></div>

    </div>

</div>

<div class="toast" id="toast"></div>

<!-- =====================================================
     FOOTER
====================================================== -->

<footer class="footer">

    <span>IONEX · KNOWLEDGE & LEARNING ENVIRONMENT</span>
    <span>Explore. Understand. Create.</span>

</footer>

</div>

<script>

/* =========================================================
   IONEX LIBRARY — CLIENT INTERACTION LAYER
========================================================= */

/* ---------------------------------------------------------
   1. PAGE NAVIGATION
--------------------------------------------------------- */

const pages = document.querySelectorAll(".page");
const navItems = document.querySelectorAll(".nav-item");

function navigateTo(pageName) {

    const target = document.getElementById(pageName);

    if (!target) {
        showToast("This workspace is not available.");
        return;
    }

    pages.forEach(page => page.classList.remove("active"));

    target.classList.add("active");

    navItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.page === pageName
        );
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    window.parent.postMessage({
        type: "ionex_library_navigation",
        page: pageName
    }, "*");
}

document.addEventListener("click", event => {

    const pageElement = event.target.closest("[data-page]");

    if (pageElement) {
        navigateTo(pageElement.dataset.page);
    }

});

/* ---------------------------------------------------------
   2. TOAST
--------------------------------------------------------- */

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(window.ionexToastTimeout);

    window.ionexToastTimeout = setTimeout(() => {
        toast.style.display = "none";
    }, 2500);
}

/* ---------------------------------------------------------
   3. MODAL
--------------------------------------------------------- */

function openModal(title, content) {

    document.getElementById("modalTitle").textContent = title;
    document.getElementById("modalBody").innerHTML = content;

    document.getElementById("modal").classList.add("open");
}

function closeModal() {

    document.getElementById("modal").classList.remove("open");
}

/* ---------------------------------------------------------
   4. SEARCH
--------------------------------------------------------- */

const globalSearch = document.getElementById("globalSearch");

if (globalSearch) {

    globalSearch.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            const query = globalSearch.value.trim();

            if (query) {
                navigateTo("books");

                const bookSearch = document.getElementById("bookSearch");

                if (bookSearch) {
                    bookSearch.value = query;
                    bookSearch.dispatchEvent(new Event("input"));
                }
            }

        }

    });

}

/* ---------------------------------------------------------
   5. BOOK SEARCH
--------------------------------------------------------- */

const bookSearch = document.getElementById("bookSearch");

if (bookSearch) {

    bookSearch.addEventListener("input", () => {

        const query = bookSearch.value.toLowerCase();

        document.querySelectorAll(".book-card").forEach(book => {

            const text = (
                book.innerText + " " + book.dataset.search
            ).toLowerCase();

            book.style.display = text.includes(query) ? "" : "none";

        });

    });

}

/* ---------------------------------------------------------
   6. BOOK FILTERS
--------------------------------------------------------- */

document.querySelectorAll("[data-filter]").forEach(filter => {

    filter.addEventListener("click", () => {

        const selected = filter.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(item => {
            item.classList.remove("active");
        });

        filter.classList.add("active");

        document.querySelectorAll(".book-card").forEach(book => {

            const visible =
                selected === "all" ||
                book.dataset.status === selected;

            book.style.display = visible ? "" : "none";

        });

    });

});

/* ---------------------------------------------------------
   7. BOOK CARD INTERACTION
--------------------------------------------------------- */

document.querySelectorAll(".book-card").forEach(book => {

    book.addEventListener("click", () => {

        const title = book.querySelector("h3")?.textContent
            || book.querySelector(".book-title")?.textContent;

        openModal(
            title || "Book Details",
            `
            <p style="color:#929DB7;line-height:1.8">
                The selected book's metadata, reading progress,
                chapters and available actions will be loaded
                through the Library backend.
            </p>
            <div style="margin-top:20px">
                <button class="text-link"
                        data-action="open-reader">
                    Open Reading Room →
                </button>
            </div>
            `
        );

        window.parent.postMessage({
            type: "ionex_book_selected",
            title: title
        }, "*");

    });

});

/* ---------------------------------------------------------
   8. STUDY TOOL SELECTION
--------------------------------------------------------- */

document.querySelectorAll("[data-tool]").forEach(tool => {

    tool.addEventListener("click", () => {

        const name = tool.dataset.tool;

        document.getElementById("toolTitle").textContent =
            name + " Workspace";

        const input = document.getElementById("toolInput");
        const content = document.getElementById("toolContent");

        input.value = "";
        content.value = "";

        if (name === "Flashcards") {
            input.placeholder = "Flashcard question";
            content.placeholder = "Flashcard answer";
        }
        else if (name === "Quizzes") {
            input.placeholder = "Assessment title";
            content.placeholder = "Assessment information";
        }
        else {
            input.placeholder = name + " title";
            content.placeholder = "Enter your " + name.toLowerCase() + "...";
        }

        document.getElementById("toolWorkspace").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        window.parent.postMessage({
            type: "ionex_study_tool_selected",
            tool: name
        }, "*");

    });

});

/* ---------------------------------------------------------
   9. READER FONT SIZE
--------------------------------------------------------- */

let readerFontSize = 18;

document.addEventListener("click", event => {

    const action = event.target.closest("[data-action]")?.dataset.action;

    if (action === "font-up") {
        readerFontSize = Math.min(readerFontSize + 1, 32);
        document.getElementById("readerContent").style.fontSize =
            readerFontSize + "px";
    }

    if (action === "font-down") {
        readerFontSize = Math.max(readerFontSize - 1, 12);
        document.getElementById("readerContent").style.fontSize =
            readerFontSize + "px";
    }

});

/* ---------------------------------------------------------
   10. READER APPEARANCE
--------------------------------------------------------- */

let readerTheme = 0;

const readerThemes = [
    {background: "#0D1422", color: "#DCE4F4"},
    {background: "#F4EFE4", color: "#34312C"},
    {background: "#FFFFFF", color: "#222222"}
];

document.addEventListener("click", event => {

    const action = event.target.closest("[data-action]")?.dataset.action;

    if (action === "reader-theme") {

        readerTheme = (readerTheme + 1) % readerThemes.length;

        const theme = readerThemes[readerTheme];
        const reader = document.getElementById("readerContent");

        reader.style.background = theme.background;
        reader.style.color = theme.color;

    }

});

/* ---------------------------------------------------------
   11. AI ASSISTANT REQUEST EVENT
--------------------------------------------------------- */

function submitAIQuestion() {

    const question = document.getElementById("assistantQuestion").value.trim();

    if (!question) {
        showToast("Enter a question first.");
        return;
    }

    window.parent.postMessage({
        type: "ionex_ai_question",
        question: question,
        context: document.getElementById("assistantContext").value,
        mode: document.getElementById("assistantMode").value
    }, "*");

    showToast("Question submitted to the integration layer.");

}

/* ---------------------------------------------------------
   12. TOOL EVENT ROUTER
--------------------------------------------------------- */

document.addEventListener("click", event => {

    const action = event.target.closest("[data-action]")?.dataset.action;

    if (!action) return;

    switch (action) {

        case "close-modal":
            closeModal();
            break;

        case "open-reader":
            closeModal();
            navigateTo("reader");
            break;

        case "search":
            navigateTo("overview");
            globalSearch?.focus();
            break;

        case "ask-ai":
            submitAIQuestion();
            break;

        case "import":
            openModal(
                "Import Book",
                `
                <p style="color:#929DB7">
                    EPUB import will connect to the Python
                    BookCollector and storage layer.
                </p>
                `
            );
            break;

        case "bookmark":
            showToast("Bookmark integration required.");
            break;

        case "highlight":
            showToast("Highlight integration required.");
            break;

        case "toc":
            showToast("Table of contents integration required.");
            break;

        case "previous-chapter":
        case "next-chapter":
            showToast("Chapter navigation integration required.");
            break;

        case "save-tool":

            window.parent.postMessage({
                type: "ionex_save_study_tool",
                title: document.getElementById("toolInput").value,
                content: document.getElementById("toolContent").value
            }, "*");

            showToast("Study tool save event submitted.");
            break;

        case "create-collection":
            showToast("Collection backend integration required.");
            break;

        case "reveal":
            showToast("Flashcard reveal integration required.");
            break;

        case "new-note":
            navigateTo("tools");
            break;

    }

});

/* ---------------------------------------------------------
   13. APPEARANCE SETTING
--------------------------------------------------------- */

const appearance = document.getElementById("appearance");

if (appearance) {

    appearance.addEventListener("change", () => {

        const selected = appearance.value;

        document.documentElement.dataset.appearance = selected;

        window.parent.postMessage({
            type: "ionex_appearance_changed",
            appearance: selected
        }, "*");

    });

}

/* ---------------------------------------------------------
   14. MODAL OUTSIDE CLICK
--------------------------------------------------------- */

document.getElementById("modal").addEventListener("click", event => {

    if (event.target.id === "modal") {
        closeModal();
    }

});

/* ---------------------------------------------------------
   15. INITIALIZATION
--------------------------------------------------------- */

window.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeModal();
    }

});

</script>

</body>
</html>
"""

    components.html(
        html_code,
        height=1800,
        scrolling=True
    )


# ============================================================
# LIBRARY ENTRY POINT
# ============================================================

render_ionex_library()

#============================================================

#IONEX BOOK STORAGE

#============================================================

BASE_DIR=Path(file).resolve().parent
BOOKS_DIR=BASE_DIR/"ionex_books"
BOOKS_DIR.mkdir(
parent=True,
exist_ok=True
)

#============================================================

#BOOK COLLECTOR

#============================================================

class BookCollector:
    def __init__(self):  
        self.storage=BOOKS_DIR  
def validate_epub(self,file_path):  
    file_path=Path(file_path)  
    if not file_path.exists():  
        return False  
    if file_path.suffix.lower()!=".epub":  
        return False  
    try:  
        with zipfile.ZipFile(  
            file_path,  
            "r"  
        )as epub:  
         if epub.testzip() is not None:  
            return False  
        files=epub.namelist()  
        if "mimetype" not in files:  
            return False  
        if "META INF/container.xml"not in files:  
            return False  
        if epub.read("mimetype")!=b"application/epub+zip":  
            return False  
    except (zipfile.BadZipFile, KeyError):  
        return False  
    return True  
     
# --------------------------------------------------------  
# EXACT FILE CHECKSUM  
# --------------------------------------------------------  

def checksum(self,file_path):  
        sha256=hashlib.sha256()  
        with open(  
        file_path,  
        "rb"  
    )as file:  
         while True:  
            data=file.read(  
            1024*1024  
        )  
        if not data:
            raise Error("Data should bee mentioned.")

        sha256.update(data)
        return sha256.hexdigest()  

# --------------------------------------------------------  
# NORMALIZE TEXT  
# --------------------------------------------------------

def normalize_text(self,text):  
        text=re.sub(  
            r"\s+",  
            " ",  
            text  
        )  
        text=re.sub(  
            r"[^\w\s]",  
            " ",  
            text  
        )  
        return text.split()  
  
# --------------------------------------------------------  
# EXTRACT BOOK CONTENT  
# -------------------------------------------------------- 

def extract_book_content():
    books=epub.read_epub(  
        str(file_path))
    content.parts=[] 
    for item in books.get_items():  
        if item.get_type() == 9:  
            html = item.get_content()
        soup=BeautifulSoup(
            html,  
            "html.parser"
            )
        text = soup.get_text(  
                text,  
                separator=" "
            )
        text = normalize_text(  
                text  
            )
        text = counter_parts.append(  
                text  
            )
    return " ".join( 
        content_parts
        )  

# --------------------------------------------------------  
# BOOK CONTENT FINGERPRINT  
# -------------------------------------------------------- 

def checksum(file_path):  
        sha256 = hashlib.sha256  
        sha256.update(  
        content.encode("utf-8")  
        )  
        return sha256.hexdigest()  

# --------------------------------------------------------  
# EXTRACT BOOK METADATA  
# --------------------------------------------------------  
      
def metadata(self,file_path):  
    book = epub.read_epub  
    title = book.get_metadata(  
        "DC",  
        "title"  
     )  
    author = book.get_metadata(  
           "DC",  
           "author"  
     )  
    identifier = book.get_metadata(  
           "DC",  
           "identifier"  
     )  
    title = (  
        title[0] [0]  
        if title  
        else ""  
     )  

    author = (  
        author[0] [0]  
        if author  
        else ""  
     )  

    identifier =(identifier[0] [0]  
        if identifier   
        else ""  
    )  

    return {  
        "title":identifier.strip(  
            title  
        ),  
        "author":identifier.strip(  
            author  
        ),  
        "identifier":identifier.strip(  
            identifier  
        )  

   }  

# --------------------------------------------------------  
# BOOK IDENTITY  
# -------------------------------------------------------- 

def book_identity(self,file_path):  
    metadata=self.metadata(  
        file_path  
    )  
    if identifier:  

        identity_data(  
            identifier  
            +"|"  
            +title  
            +"|"  
            +author  
    )  
    else:  
        identity_data(  
            title  
            +"|"  
            +author  
            +"|"  
            +content_hash  
    )  
    return hashlib.sha256(  
        identity_data.encode("utf-8")).hexdigest()  

    content_hash=self.content_ckecksum(  
        file_path  
    )  

# --------------------------------------------------------  
# COLLECT BOOK  
# --------------------------------------------------------  

    def collect(self,file_path,title):  
        file_path=Path(  
        file_path  
    )  
