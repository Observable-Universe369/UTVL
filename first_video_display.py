First Video Display

#======================================================================================
#  FIRST VIDEO  DISPLAY
#======================================================================================

import streamlit as st
import html
from All_in_One_Utility import Utility_Category, initialize_video_services


def render_ionex_discover(videos):

    st.markdown("""
    <style>
    .ionex-discover {
        color: #E8ECF8;
        font-family: Inter, sans-serif;
    }

    .ionex-heading {
        font-size: 27px;
        font-weight: 700;
        letter-spacing: 1px;
        margin-bottom: 5px;
    }

    .ionex-subheading {
        color: #8995B2;
        font-size: 13px;
        margin-bottom: 25px;
    }

    .ionex-video-card {
        background: #0D111C;
        border: 1px solid #20283B;
        border-radius: 14px;
        overflow: hidden;
        margin-bottom: 20px;
        transition: border-color .2s ease;
    }

    .ionex-video-card:hover {
        border-color: #718BFF;
    }

    .ionex-thumbnail {
        width: 100%;
        aspect-ratio: 16 / 9;
        object-fit: cover;
        display: block;
    }

    .ionex-video-info {
        padding: 14px;
    }

    .ionex-video-title {
        color: #F1F4FF;
        font-size: 15px;
        font-weight: 650;
        line-height: 1.5;
        margin-bottom: 8px;
    }

    .ionex-video-channel {
        color: #929DB7;
        font-size: 12px;
    }

    .ionex-video-category {
        color: #79DFFF;
        font-size: 10px;
        letter-spacing: 1px;
        margin-bottom: 8px;
        text-transform: uppercase;
    }

    .ionex-video-open {
        display: block;
        text-decoration: none;
        color: inherit;
    }
    </style>
    """, unsafe_allow_html=True)

    st.markdown("""
    <div class="ionex-discover">
        <div class="ionex-heading">IONEX</div>
        <div class="ionex-subheading">
            Discover knowledge. Explore ideas. Build your future.
        </div>
    </div>
    """, unsafe_allow_html=True)

    if not videos:
        st.info("No videos available yet.")
        return

    columns = st.columns(3, gap="medium")

    for index, video in enumerate(videos):

        if isinstance(video, dict):
            get = video.get
        else:
            get = lambda key, default=None: getattr(
                video, key, default
            )
        channel = html.escape(str(get("channel_name",get( "Unknown channel"))))
        category = html.escape(str(get("category", "Knowledge")))
        thumbnail = html.escape(str(get("thumbnail_url", "")), quote=True)
        video_url = html.escape(str(get("source_url", "")), quote=True)
        title = html.escape(str(get("title", "Untitled video")))

        with columns[index % 3]:
            st.markdown(f"""
            <div class="ionex-video-card">
                <a class="ionex-video-open"
                href="{video_url}"
                   target="_blank"
                   rel="noopener noreferrer">
                    <img class="ionex-thumbnail"
                         src="{thumbnail}"
                         alt="Video thumbnail">
                    <div class="ionex-video-info">
                        <div class="ionex-video-category">
                            {category}
                        </div>
                        <div class="ionex-video-title">
                            {title}
                        </div>
                        <div class="ionex-video-channel">
                            {channel}
                        </div>
                    </div>
                </a>
            </div>
            """, unsafe_allow_html=True)

# ==========================================
# IONEX VIDEO DISCOVERY INTEGRATION
# ==========================================

def ionex_load_first_video(
    category,
    query = "growth",
    max_results = 50,
):
    database,ingestion=initialize_video_services()

    result = ingestion.discover_videos(
        category=category,
        query = query,
        max_results=max_results,
        page_token = None,
    ) 

    if not isinstance(result, dict):
        raise TypeError(
            "Video discovery must return a dictionary."
        )

    videos = result.get("items",[])

    if not videos:
        return []

    return videos

def ionex_play_video(video):

    if isinstance(video, dict):
        video_url = video.get("source_url")
    else:
        video_url = getattr(video, "source_url", None)

    if not video_url:
        st.error("Video source URL is missing.")
        return

    st.video(video_url) 

def render_ionex_load_first_videos(
    category,
    query="growth",
):
    videos= ionex_load_first_video(
        category=category,
        query=query,
        max_results=50,
    )

    if not videos:
        st.info("No videos found.")
        return

    selected_video = videos[0]
    
    st.markdown("### Enjoy Learning")

    ionex_play_video(selected_video)

    st.markdown("### Explore More")
        
    render_ionex_discover(videos)

def ionex_page_discover(): 
    """
    Render the IONEX Discover page.

    Displays the Discover page hero section and presents
    useful learning videos retrieved from the IONEX content
    discovery and database systems.

    Allows users to explore available videos, inspect
    their information and select a video for further
    learning in the IONEX Video Workspace.

    Returns:
        None:
            Renders the Discover page through Streamlit components.

    Notes:
        Retrieves approved video records from the IONEX database.

        Video selection is maintained through Streamlit
        session state using the appropriate video identifier.

        Full video playback, learning notes and detailed
        interaction belong to the IONEX Video Workspace.

        Video discovery, database persistence and presentation
        are handled by their respective application components.
    """
    ionex_hero(
        "YOUR LEARNING UNIVERSE",
        "Think beyond. Build without limits.",
        "Discover useful knowledge, develop valuable skills, "
        "and turn focused learning into meaningful progress.",
    )
    render_ionex_load_first_videos(
        category=Utility_Category.MOTIVATION,
        query="success and growth motivation",
    )
    
    video = st.session_state.get("ionex_selected_video")

    if not video:
        st.info("Open a video from the Homepage to load it in the Workspace.")
        return

    st.markdown(f"###{video.get('title','selected video')}")

    url = (
        video.get("url")
        or video.get("source_url")
        or video.get("video_url")
    )
    if url:
        st.video(url)
    else:
        st.warning("This record has no playback url connected.")

    video_id = str(
        video.get("video_id")
        or video.get("id")
        or video.get('title','selected_video')
    )
    notes_key = f"Notes ~ {video_id}"

    if notes_key not in st.session_state:
        st.session_state[notes_key] = " "
        
    notes_key = f"Notes ~ {video_id}"

    st.markdown(
        """
        <style>
        div[data-testid="stTextArea"] textarea {
            background-color: #0D111C !important;
            color: #FFFFFF !important;
            border: 1px solid #414653 !important;
            border-radius: 18px !important;
            padding: 14px 16px !important;
            font-family: Arial, sans-serif !important;
            font-size: 15px !important;
            line-height: 1.6 !important;
            transition: border-color 0.2s ease,
                        box-shadow 0.2s ease !important;
        }

        div[data-testid="stTextArea"] textarea:focus {
            border-color: #8874FF !important;
            box-shadow: 0 0 0 1px #8874FF !important;
        }

        div[data-testid="stTextArea"] textarea::placeholder {
            color: #8991A3 !important;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )

    st.text_area(
        "Learning notes",
        placeholder="✍️ Capture a thought or precious idea...",
        key=notes_key,
        height="content",
        label_visibility="collapsed",
    )

    saved_notes = st.session_state[notes_key]
