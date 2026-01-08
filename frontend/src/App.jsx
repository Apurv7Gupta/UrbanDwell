import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { Home } from "@/pages/Home";
import { Auth } from "@/pages/Auth";
import { AddRoom } from "@/pages/AddRoom";
import { MyRooms } from "@/pages/MyRooms";
import { EditRoom } from "@/pages/EditRoom";
import { Toaster } from "@/components/ui/sonner";
import "@/App.css";

function App() {
  return (
    <>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/add-room" element={<AddRoom />} />
            <Route path="/my-rooms" element={<MyRooms />} />
            <Route path="/edit-room/:id" element={<EditRoom />} />
          </Routes>
          <Toaster position="top-center" richColors />
        </BrowserRouter>
      </AuthProvider>
    </>
  );
}

export default App;
