import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../Common/Navbar.jsx";
import ClientChat from "../Common/ChatSupport.jsx";
import defaultImage from "../assets/images/image.png";
import { api_group_1 } from "../interceptors/axios.js";

function Home() {
  const [user, setUser] = useState([]);
  const [user_id, setUserId] = useState("");
  const [username, setUsername] = useState("");
  const [sites, setSites] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [selectedSite, setSelectedSite] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [enteredPin, setEnteredPin] = useState("");
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [pinError, setPinError] = useState("");

  const navigate = useNavigate();

  // base url
  useEffect(() => {
    api_group_1.defaults.baseURL =
      "https://authinc-inc2024-group1-wfqq.onrender.com";
  }, []);

  // extracting mock username
  const usernameFromEmail = async (data) => {
    const email = data.email;
    const [username] = email.split("@");
    setUsername(username);
  };

  // fetching logged user details
  const fetchLoginUser = async () => {
    try {
      // testing api with specific user id
      const response = await api_group_1.get(`/api/u/${166}`);
      // const response = await api_group_1.get(`/api/u/t`);

      const data = response.data;
      const id = data.user_id;

      setUser(data);
      setUserId(id);
      usernameFromEmail(data);
    } catch (error) {
      console.error(`Error fetching login user: ${error}`);
    }
  };

  // fetching sites the logged user is in
  const fetchLoggedUserSites = async () => {
    try {
      const response = await api_group_1.get(`/api/sug/cu/${user_id}`);
      setSites(response.data);
      console.log(response.data);
    } catch (error) {
      console.error(`Error fetching sites for logged user: ${error}`);
    }
  };

  // fetching profiles the logged user has for the specific site
  const fetchLoggedUserProfilesForSites = async (site_id) => {
    try {
      const response = await api_group_1.get(`/api/p/s/${site_id}`);
      setProfiles(response.data);
    } catch (error) {
      console.error(
        `Error in fetching profiles the logged user for sites: ${error}`
      );
    }
  };

  // handling chosen site
  const handleSiteClick = async (site) => {
    setSelectedSite(site);
    await fetchLoggedUserProfilesForSites(site.um_site.site_id);
    setShowProfileModal(true);
  };

  // handling profile selection and storing the profile id
  const handleProfileSelection = (profile) => {
    // if the profile requires pin
    if (profile.profile_pin) {
      setSelectedProfile(profile);
      setShowProfileModal(true);
    } else {
      //if the profile does not require pin
      setShowProfileModal(false);
      localStorage.setItem("selectedProfileId", profile.profile_id);
      navigate(`/sug/${selectedSite.um_site.site_id}`);
    }
  };

  // handles pin portion
  const handlePinSubmit = async () => {
    try {
      const response = await api_group_1.post("/api/p/vp", {
        profile_id: selectedProfile.profile_id,
        enteredPin: enteredPin,
      });
  
      if (response.data.isMatch) {
        // pin is correct
        setShowProfileModal(false);
        localStorage.setItem("selectedProfileId", selectedProfile.profile_id);
        navigate(`/sug/${selectedSite.um_site.site_id}`);
      } else {
        // pin is incorrect
        setPinError("Incorrect PIN. Please try again.");
        window.location.reload();
      }
    } catch (error) {
      console.error(`Error verifying PIN:`, error);
      setPinError("An error occurred. Please try again.");
    }
  };
  
  // fetching data with use effect
  useEffect(() => {
    const fetchUserAndSite = async () => {
      await fetchLoginUser();
      if (user_id) {
        fetchLoggedUserSites(user_id);
      }
    };

    fetchUserAndSite();
  }, [user_id]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Navbar />
      <ClientChat />
      <div className="container flex flex-col min-h-[50vh] items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="justify-center flex flex-col lg:flex-row w-full gap-6">
          <h1 className="text-3xl font-semibold text-gray-800 mb-6 sm:text-4xl lg:text-5xl">
            Welcome, {username}!
          </h1>
        </div>
      </div>

      <div className="container my-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full lg:w-1/2">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">
              User Details
            </h3>
            <div>
              <strong>Email:</strong> {user.email}
            </div>
            <div>
              <strong>Status:</strong>{" "}
              {user?.um_status?.status_name || "Unknown"}
            </div>
          </div>
        </div>
      </div>

      <div className="container my-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full lg:w-1/2">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">Sites</h3>
            <Link to={`/cs`} className="text-blue-500 hover:underline">
              <button className="bg-blue-500 text-white font-semibold py-2 px-4 rounded">
                Create Site
              </button>
            </Link>
            <ul className="space-y-2">
              {sites.length > 0 ? (
                sites.map((site) => (
                  <li
                    key={site.site_id}
                    className="bg-gray-50 rounded-lg p-3 text-gray-800 shadow-sm"
                  >
                    <div>
                      <strong>Site Name:</strong> {site.um_site.site_name}
                    </div>
                    <div>
                      <strong>Description:</strong>{" "}
                      {site.um_site.site_description}
                    </div>
                    <div>
                      <strong>Role In Site:</strong>{" "}
                      {site.um_role_permission.um_role.role_name}
                    </div>
                    <button
                      onClick={() => handleSiteClick(site)}
                      className="text-blue-500 hover:underline"
                    >
                      <i className="fas fa-arrow-right"></i> View Profiles
                    </button>
                  </li>
                ))
              ) : (
                <li className="bg-gray-50 rounded-lg p-3 text-gray-800 shadow-sm">
                  No sites available.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Profile Selection Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">
              Select Profile
            </h3>
            <ul className="space-y-2">
              {profiles.length > 0 ? (
                profiles.map((profile) => (
                  <li
                    key={profile.profile_id}
                    className="bg-gray-50 rounded-lg p-3 text-gray-800 shadow-sm flex items-center"
                  >
                    <img
                      src={defaultImage}
                      alt={profile.profile_name}
                      className="w-12 h-12 rounded-full mr-4"
                    />
                    <div className="flex flex-col">
                      <strong>{profile.profile_name}</strong>
                      {selectedProfile?.profile_id === profile.profile_id ? (
                        <>
                          <br></br>
                          <label htmlFor="pin" className="mb-2 font-semibold">
                            Enter PIN
                          </label>
                          <input
                            type="password"
                            id="pin"
                            value={enteredPin}
                            onChange={(e) => setEnteredPin(e.target.value)}
                            className="mb-4 p-2 border rounded"
                          />
                          {pinError && (
                            <p className="text-red-500 text-sm">{pinError}</p>
                          )}
                          <button
                            onClick={handlePinSubmit}
                            className="bg-blue-500 text-white font-semibold py-2 px-4 rounded"
                          >
                            Submit PIN
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleProfileSelection(profile)}
                          className="text-blue-500 hover:underline text-sm"
                        >
                          <i className="fas fa-arrow-right"></i> Select Profile
                        </button>
                      )}
                    </div>
                  </li>
                ))
              ) : (
                <li className="bg-gray-50 rounded-lg p-3 text-gray-800 shadow-sm">
                  No profiles available for this site.
                </li>
              )}
            </ul>
            <button
              onClick={() => setShowProfileModal(false)}
              className="bg-red-500 text-white font-semibold py-2 px-4 rounded mt-4"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
