import axios from "axios";

// create an axios instance with a given baseurl
export const createApiInstance = (baseURL) => {
    return axios.create({
        baseURL: `${baseURL}`,
        withCredentials: true, // includes credentials (cookies, authorization headers, etc.) in cross-site requests
    });
};

// set up interceptors for multiple Axios instances
export const setupInterceptors = (apiInstances, getAccessToken, updateAccessToken) => {
    apiInstances.forEach(api => {
        // request interceptor to add the authorizaton header with the jwt token
        api.interceptors.request.use(
            (config) => {
                const token = getAccessToken();
                if (token) {
                    config.headers["Authorization"] = `Bearer ${token}`;
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        // response interceptor to handle token refresh logic
        api.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;

                //  error is 401 and the request has not been retried
                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true; // Mark the request as retried

                    try {
                        // prevent infinite loops by checking if the error occurred on the refresh token endpoint
                        if (originalRequest.url.includes("/user/refresh_token")) {
                            updateAccessToken(null);
                            window.location.href = "/login";
                            return Promise.reject(error);
                        }

                        // attempt to refresh the token
                        const response = await apiInstances[0].post("/user/refresh_token");
                        const newToken = response.data.access_token;

                        // update the access token and retry the original request
                        updateAccessToken(newToken);
                        originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
                        return axios(originalRequest);

                    } catch (refreshError) {
                        // if token refresh fails, redirect to login and clear the access token
                        updateAccessToken(null);
                        window.location.href = "/login";
                        return Promise.reject(refreshError);
                    }
                }

                // for other errors, reject the promise with the error object
                return Promise.reject(error);
            }
        );
    });
};

// creating instances
const api_group_1 = createApiInstance(import.meta.env.VITE_G1_API_URL);
const api_group_3 = createApiInstance(import.meta.env.VITE_G3_API_URL);
const api_group_4 = createApiInstance(import.meta.env.VITE_G4_API_URL)

// export the api instance
export { api_group_1, api_group_3, api_group_4 };
