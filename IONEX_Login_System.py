#IONEX Login System.py

import streamlit as st
import re
from supabase import create_client
import logging
import os

#----------------------IONEX LOGIN SYSTEM------------------------------------------

st.set_page_config( 
    page_title="UTVL|Account",
    page_icon="🌐",
    layout="centered",
)
looger=logging.getLogger(__name__)
# ---------------- SUPABASE CONFIGURATION ----------------
try:
    SUPABASE_URL=st.secrets["SUPABASE_URL"]
    SUPABASE_KEY=st.secrets["SUPABASE_KEY"]
    UTVL_REDIRECT_URL=st.secrets["UTVL_REDIRECT_URL"]

    if not all ([SUPABASE_URL ,SUPABASE_KEY ,IONEX_REDIRECT_URL]):
        raise ValueError("Supabase configuration is empty.")

# Keep a separate Supabase client for this Streamlit session.
# This helps preserve the client's authentication state across reruns.

    if "utvl_supabase_client" not in st.session_state:
        st.session_state["utvl_supabase_client"]=supabase_create_client(
                SUPABASE_URL,
                SUPABASE_KEY,
            )
    supabase = st.session_state["utvl_supabase_client"]

except Exception:
    logger.exception("UT-VL Supabase initialization failed.")
    st.error(
        "UTVL authentication is not configured . ",
        "Please configure the required application secrets."
    )
    st.stop()

#---------------------------- IONEX Session State--------------------------------------

if not "utvlsupabase_auth_session" in st.session_state:
    st.session_state["utvl_auth_session"]=None

if not "utvl_authenticated_user" in st.session_state:
    st.session_state["utvl_authenticated_user"]=None

if not "utvl_auth_view" in st.session_state:
    st.session_state["utvl_auth_view"]="sign_in"

#------------------- IONEX AUTHENTICATION FUNCTIONS ----------------------------------

def utvl_sign_up(email: str, password: str):
    """
    Create a new UTVL account and request email confirmation through Supabase authentication .
    """
    response = supabase.auth.sign_up(
        {
            "email":email,
            "password":password,
            "options":{
                "email_redirect_to":UTVL_REDIRECT_URL,
            }
        }
    )

 # Do not treat registration as a completed sign-in.
 # New email accounts must confirm their email first.

    if response.session is not None:
        st.session_state["utvl_auth_session"]=response.session
        st.session_state["utvl_authenticated_user"]=response.user

        return response

def utvl_sign_in(email:str,password:str):
    """
    Authenticate an existing UTVL preserved account.
    """
    response = supabase.auth.sign_in_with_password(
        {
            "email":email,
            "password":password,
        }
    )

    if response is None:
        raise ValueError("Authentication did not return a session.")

    st.session_state["utvl_auth_session"]=response.session
    st.session_state["utvl_authenticated_user"]=response.user

    return response

def utvl_sign_out():
    """
    Sign out from UTVL current Supabase authentication session.
    """
    response=supabase.auth.sign_out()

    st.session_state["utvl_auth_session"]=None
    st.session_state["utvl_authenticated_user"]=None
    st.session_state["utvl_auth_view"]="sign_out"

    return response

# ---------------- AUTHENTICATION CALLBACK ----------------

# Handles the Supabase PKCE authorization-code callback.
# The code must be exchanged using the same PKCE verifier.


# ---------------- IONEX TEXT NAVIGATION COMPONENT ----------------

UTVL_NAVIGATION = st.components.v2.component(
    name="ionex_text_navigation",
    html="""
            <nav class="ionex-navigation" aria-label="Account navigation">
            <a href="#" id="ionex-sign-in">Sign In</a>
            <a href="#" id="ionex-sign-up">Sign Up</a>
        </nav>
    """,

css="""
    .ionex-navigation {
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 8px 0;
    }

    .ionex-navigation a {
        color: #55c8ff;
        font-size: 16px;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
        transition: color 180ms ease;
    }

    .ionex-navigation a:hover {
        color: #b4eaff;
    }

    .ionex-navigation a:focus-visible {
        outline: 2px solid #55c8ff;
        outline-offset: 5px;
    }
""",
js="""
    export default function(component) {
    const { parentElement, setTriggerValue } = component;

    const signIn = parentElement.querySelector(
        "#ionex-sign-in"
    );

    const signUp = parentElement.querySelector(
        "#ionex-sign-up"
    );

    const handleSignIn = (event) => {
        event.preventDefault();
        setTriggerValue("navigation_action", "sign_in");
    };

    const handleSignUp = (event) => {
        event.preventDefault();
        setTriggerValue("navigation_action", "sign_up");
    };

    signIn.addEventListener("click", handleSignIn);
    signUp.addEventListener("click", handleSignUp);

    return () => {
        signIn.removeEventListener("click", handleSignIn);
        signUp.removeEventListener("click", handleSignUp);
            };
        }
    """,
    )

def ionex_get_navigation_action():

    """
    Return the text navigation action selected by the user.
    """
    result=IONEX_NAVIGATION(
        key="ionex_text_navigation"
    )
    return getattr(result,"navigation_action",None)

if st.button(
    "Continue with Google Sign In",
    key="ionex_google_sign_in",
    use_container_width=True,
    ):
        try:
            redirect_url=st.secrets.get("IONEX_REDIRECT_URL")
            if not redirect_url:
                st.error("IONEX Google Sign-In redirect URL is not configured.")
                st.stop()

            oauth_response=Supabase.sign_in_with_oauth(
                {
                    "provider":"google",
                    "options{redirect_url}":redirect_url,
                    
                }
            )
            if not oauth_response.url:
                st.error("Supabase did not return an OAuth URL.")
            
            else:
                st.link_button(
                    "Continue with Google",
                    oauth_response.url,
                    use_container_width=True,
                )
        
        except Exception:
            st.error("IONEX could not start thee Google Sign In")

navigation_action=ionex_get_navigation_action()

if navigation_action=="sign_in":
    st.session_state["auth_view"]="sign_in"

if navigation_action=="sign_up":
    st.session_state["auth_view"]="sign_up"


#--------------UI Integration of App-------------------------------------------------
st.markdown(
    """
    <style>
        :root {
            --ionex-bg: #070B18;
            --ionex-panel: #0D1427;
            --ionex-cyan: #55D8FF;
            --ionex-violet: #8874FF;
            --ionex-text: #F4F7FF;
            --ionex-muted: #A6B2CA;
            --ionex-border: #26344F;
        }

        .stApp {
            background:
                radial-gradient(
                    ellipse at 12% 18%,
                    rgba(85, 216, 255, 0.10),
                    transparent 34%
                ),
                radial-gradient(
                    ellipse at 88% 78%,
                    rgba(136, 116, 255, 0.12),
                    transparent 36%
                ),
                linear-gradient(
                    145deg,
                    #070B18 0%,
                    #0A1020 52%,
                    #070B18 100%
                );
            color: var(--ionex-text);
        }

        #MainMenu,
        footer,
        header {
            visibility: hidden;
        }

        .block-container {
            max-width: 1160px;
            padding: 2.5rem 1.5rem 3rem;
        }

        .ionex-brand {
            display: flex;
            align-items: center;
            gap: 12px;
            color: var(--ionex-text);
            font-size: 1.2rem;
            font-weight: 800;
            letter-spacing: 0.22rem;
            margin-bottom: 4rem;
        }

        .ionex-brand-mark {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 42px;
            height: 42px;
            border: 1px solid rgba(85, 216, 255, 0.4);
            border-radius: 14px;
            background: linear-gradient(
                135deg,
                rgba(85, 216, 255, 0.15),
                rgba(136, 116, 255, 0.18)
            );
            color: var(--ionex-cyan);
            font-size: 1.35rem;
        }

        .ionex-eyebrow {
            color: var(--ionex-cyan);
            font-size: 0.76rem;
            font-weight: 700;
            letter-spacing: 0.16rem;
            margin-bottom: 1.3rem;
        }

        .ionex-headline {
            color: var(--ionex-text);
            font-size: clamp(2.7rem, 5vw, 4.8rem);
            font-weight: 780;
            letter-spacing: -0.055em;
            line-height: 1.06;
            margin: 0 0 1.5rem;
        }

        .ionex-headline span {
            background: linear-gradient(
                100deg,
                #55D8FF 0%,
                #A99BFF 55%,
                #8874FF 100%
            );
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .ionex-description {
            color: var(--ionex-muted);
            font-size: 1.04rem;
            line-height: 1.85;
            max-width: 410px;
        }

        .ionex-feature {
            color: #CBD7EC;
            font-size: 0.92rem;
            line-height: 1.9;
            margin-top: 2rem;
        }

        div[data-testid="stForm"] {
            background: linear-gradient(
                155deg,
                rgba(16, 26, 48, 0.97),
                rgba(10, 16, 31, 0.98)
            );
            border: 1px solid var(--ionex-border);
            border-radius: 22px;
            padding: 1.8rem;
            box-shadow: 0 24px 80px rgba(0, 0, 0, 0.28);
        }

        div[data-testid="stTextInput"] label {
            color: #DCE5F8;
            font-weight: 600;
        }

        div[data-testid="stTextInput"] input {
            background: #090F1F;
            color: var(--ionex-text);
            border: 1px solid #34425F;
            border-radius: 11px;
            min-height: 3.15rem;
        }

        div[data-testid="stTextInput"] input:focus {
            border-color: var(--ionex-cyan);
            box-shadow: 0 0 0 1px var(--ionex-cyan);
        }

        div[data-testid="stFormSubmitButton"] button {
            min-height: 3.15rem;
            border: 0;
            border-radius: 11px;
            color: white;
            font-weight: 700;
            background: linear-gradient(
                105deg,
                #397DF6,
                #765CF5
            );
            transition: filter 180ms ease;
        }

        div[data-testid="stFormSubmitButton"] button:hover {
            filter: brightness(1.15);
        }

        div[data-testid="stButton"] button {
            min-height: 3rem;
            border: 1px solid #34425F;
            border-radius: 11px;
            background: rgba(255, 255, 255, 0.025);
            color: var(--ionex-text);
            font-weight: 600;
        }

        div[data-testid="stButton"] button:hover {
            border-color: var(--ionex-cyan);
            color: var(--ionex-cyan);
        }

        .ionex-footer {
            color: #71809D;
            font-size: 0.78rem;
            line-height: 1.8;
            margin-top: 2rem;
        }

        @media (max-width: 760px) {
            .block-container {
                padding: 1.5rem 1rem 2rem;
            }

            .ionex-brand {
                margin-bottom: 2rem;
            }

            .ionex-headline {
                font-size: clamp(2.5rem, 11vw, 3.7rem);
            }

            div[data-testid="stForm"] {
                padding: 1.25rem;
            }
        }
    </style>
    """,
    unsafe_allow_html=True,
)
st.markdown(
    """
    <div class="ionex-brand">
        <span class="ionex-brand-mark">✳</span>
        <span>IONEX</span>
    </div>
    """,
    unsafe_allow_html=True,
)

left, right = st.columns([1.05, 1], gap="large")

with left:
    st.markdown(
        """
        <div class="ionex-eyebrow">
            INTELLIGENCE. IN MOTION.
        </div>

        <div class="ionex-headline">
            Think beyond.<br>
            <span>Build without limits.</span>
        </div>

        <div class="ionex-description">
            One account. A world of possibilities.
            Your next chapter starts here.
        </div>

        <div class="ionex-feature">
            ✦ &nbsp; Designed for ambitious minds<br>
            ✦ &nbsp; One place to begin your journey<br>
            ✦ &nbsp; Built around your goals
        </div>
        """,
        unsafe_allow_html=True,
    )

#-------------------------- SIGN IN SYSTEM -----------------------------------------------

with right:
    auth_view = st.session_state["auth_view"]

    # ---------------- IONEX AUTHENTICATED VIEW ----------------

if st.session_state["authenticated_user"] is not None:
    authenticated_user=st.session_state["authenticated_user"]

    st.success("You are successfully Signed In to IONEX." )

    st.write(f"Signed In as: {authenticated_user.email}")

    if st.button("sign_out" , key = "ionex_sign_out"):
        try:
            sign_out()
            st.rerun()

        except Exception:
            st.error("IONEX could not Sign you out.")
            st.stop()

    if "auth_view" not in st.session_state:
        st.session_state = "sign_in"

    elif st.session_state["auth_view"]=="sign_in":

        with st.form("ionex_sign_in_form"):
            st.subheader("Welcome back")
            st.caption("Sign in to your IONEX Account.")


            email = st.text_input(
                "Email address",
                placeholder = "Email address",
                key = "ionex_email",
        )

            password = st.text_input(
                "Create Password",
                placeholder = "Password",
                type="password",
                key = "ionex_sign_in_password"
        )

            confirm_password = st.text_input(
                "confirm_password",
                placeholder = "confirm_password",
                type = "password",
                key = "ionex_confirm_password",
            )
    sign_in_submitted = st.form_submit_button("Sign In")

if sign_in_submitted:

    if not email.strip() or not password or not confirm_password:
        st.warning("Enter both your email address and password.")

    elif password!=confirm_password:
        st.warning("Your passwords do not match.")

    else:
        try:
           response = ionex_sign_in(email.strip(),password,)

           if response.session is not None or response.session is not None:
            st.info(
                "Registration received. Check your email "
                "complete account confirmation."
            )
           else:
            st.success(
                    "Your IONEX Account has been created."
                )
            st.rerun()

        except Exception:
            st.error(
                "Unable to authenticate.Check your details"\
                "or Try Again."
                )

            if st.button(
                "Already have an account? Sign In",
                key="ionex_switch_to_sign_in",
                use_container_width=True,
            ):
                st.session_state["auth_view"]="sign_in"
                st.rerun()

#------------------------------SIGN UP SYSTEM--------------------------------------

sign_up_submitted = st.form_submit_button("Create Account")   

if sign_up_submitted:
    if not email.strip() or not password or not confirm_password:
        st.warning("Complete all fields.")

    elif password != confirm_password:
        st.warning("Your password does not match confirmation of password.")

    else:
        try:
            response=ionex_sign_up(
                email.strip,
                password,
                )
            if response is not None or response_session is None:
                st.success(
                    "Check your email for confirmation."\
                    "Registration successful."
                )

            elif response_Session is not None:
                st.success("You are successfully signed in to IONEX.")

            else:
                st.error("IONEX could not confirm the registration result.")

        except Exception:
                st.error("IONEX could not complete the registration.",
                    "Please Try Again.")
                email = st.text_input(
                "Email address",
                placeholder = "Email address",
                key = "ionex_sign_up_email",
        )

        password = st.text_input(
            "Create Password",
            placeholder = "Password",
            type="password",
            key = "ionex_sign_up_password"
        )

        confirm_password = st.text_input(
                "confirm_password",
                placeholder = "confirm_password",
                type = "password",
                key = "ionex_confirm_password",
            )

st.markdown(
"""
<style>
    div[data-testid="st.Button"] button {
        background: transparent;
        color: #55c8ff;
        border: none;
        padding: 0;
        min-height: 0;
        font-size: 1rem;
        font-weight: 650;
        box-shadow: none;
    }

    div[data-testid="stButton"] button:hover {
        color: #a4e4ff;
        background: transparent;
        border: none;
    }
</style>
""",
unsafe_allow_html=True,
)
