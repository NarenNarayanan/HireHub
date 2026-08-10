import { Button } from "./ui/button";
import apiList from "../lib/apiList";

// The official Google "G" mark - kept as an inline SVG so no external
// asset/network request is needed just to render the button.
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.48-1.13 2.73-2.4 3.58v2.98h3.88c2.27-2.09 3.57-5.17 3.57-8.8Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-2.98c-1.08.72-2.45 1.15-4.05 1.15-3.11 0-5.75-2.1-6.69-4.92H1.3v3.09C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.31 14.34A7.2 7.2 0 0 1 4.93 12c0-.81.14-1.6.38-2.34V6.57H1.3A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.3 5.43l4.01-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.35.61 4.6 1.8l3.44-3.44C17.94 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.3 6.57l4.01 3.09C6.25 6.84 8.89 4.77 12 4.77Z"
    />
  </svg>
);

const GoogleButton = ({ label = "Continue with Google" }) => (
  <Button
    type="button"
    variant="secondary"
    size="lg"
    className="w-full gap-2 bg-white"
    onClick={() => {
      // Full-page redirect, not an axios call - Google's consent screen
      // needs to own the tab, then it bounces back to /auth/google/callback
      // on the server, which redirects the browser again to
      // /oauth/callback on the frontend with a token in the query string.
      window.location.href = apiList.google;
    }}
  >
    <GoogleIcon />
    {label}
  </Button>
);

export default GoogleButton;
