import { Suspense } from "react";
import "./css/App.css";
import { Provider } from "react-redux";
import { store } from "../store/store";
import AppRouter from "../router/appRouter.router";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { ToastContainer } from "react-toastify";
import AppLoading from "@/core/ui/components/AppLoading";

import { LanguageProvider } from "../I18n/hooks/useLocalization";
import { AuthProvider } from "@/core/context/AuthProvider";
import { WebSocketProvider } from "@/core/websocket/WebSocketProvider";
import NotificationListener from "@/core/notifications/NotificationListener";


function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <GoogleOAuthProvider clientId="566250645938-adp1v52lh7r0fsdu5t0n1h5rrhom8e90.apps.googleusercontent.com">
          <WebSocketProvider>
            <Suspense fallback={<AppLoading />}>
              <LanguageProvider>
                <AppRouter />

            
                <NotificationListener />

                <ToastContainer
                  position="top-right"
                  autoClose={4000}
                  hideProgressBar={false}
                  newestOnTop
                  closeOnClick
                  pauseOnFocusLoss
                  draggable
                  pauseOnHover
                  theme="colored"
                  limit={5}
                />
              </LanguageProvider>
            </Suspense>
          </WebSocketProvider>
        </GoogleOAuthProvider>
      </AuthProvider>
    </Provider>
  );
}

export default App;
