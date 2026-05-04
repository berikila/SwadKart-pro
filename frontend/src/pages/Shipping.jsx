import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { saveShippingAddress } from "../redux/cartSlice";
import CheckoutSteps from "../components/CheckoutSteps";
import { MapPin } from "lucide-react";

// Modular Components
import AddressMap from "../components/order/AddressMap";
import AddressForm from "../components/order/AddressForm";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const Shipping = () => {
  const { shippingAddress } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

   // --- States ---
  const [formData, setFormData] = useState({
    fullName: shippingAddress?.fullName || userInfo?.name || "",
    address: shippingAddress?.address || "",
    city: shippingAddress?.city || "",
    postalCode: shippingAddress?.postalCode || "",
    state: shippingAddress?.state || "",
    phone: shippingAddress?.phone || "",
  });
  const [addressType, setAddressType] = useState(
    shippingAddress?.addressType || t("shipping_default_address_type")
  );
  const [mapCenter, setMapCenter] = useState([
    shippingAddress?.lat || 26.9124,
    shippingAddress?.lng || 75.7873,
  ]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

   // --- Logic: Fetch Address from Coords (Via W3W API) ---
  const fetchAddressFromCoords = async (lat, lng) => {
    try {
      const res = await fetch(
          `${BASE_URL}/api/v1/users/location/reverse?lat=${lat}&lng=${lng}`
        );
      const result = await res.json();

      if (res.ok && result.data) {
        const addr = result.data;

        setFormData((prev) => ({
           ...prev,
          address: `${addr.address || ""} ${addr.neighborhood || ""}`,
          city: addr.city || t("shipping_addis_ababa"),
          postalCode: addr.postcode || "",
          state: addr.state || "Addis Ababa",
          threeWords: addr.threeWords || "",
        }));
       } else if (!res.ok) {
         // Fallback: still populate coords even if W3W fails
        console.warn("W3W reverse geocode failed, using manual entry fallback");
       }
     } catch (e) {
      console.error("Geocoding Error:", e);
     }
   };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery || searchQuery.trim().length < 2) return;
    setIsSearching(true);
    try {
      const res = await fetch(
          `${BASE_URL}/api/v1/users/location/search?q=${encodeURIComponent(searchQuery)}`
         );
      const result = await res.json();

      if (res.ok && result.data && result.data.length > 0) {
        const bestMatch = result.data.find((r) => r.lat !== 0 && r.lng !== 0) || result.data[0];
       
         // Show selection dropdown in search results area - use map center to pan
        setMapCenter([bestMatch.lat, bestMatch.lng]);
        fetchAddressFromCoords(bestMatch.lat, bestMatch.lng);
       } else if (!res.ok) {
        console.warn("W3W search failed");
       }
     } catch (e) {
      console.error("Search Error:", e);
     } finally {
      setIsSearching(false);
     }
   };

  const handleCurrentLocation = () => {
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newPos = [pos.coords.latitude, pos.coords.longitude];
        setMapCenter(newPos);
        fetchAddressFromCoords(newPos[0], newPos[1]);
        setLoadingLocation(false);
      },
       () => {
        alert(t("shipping_permission_denied"));
        setLoadingLocation(false);
       },
      { enableHighAccuracy: true }
    );
  };

  const submitHandler = (e) => {
    e.preventDefault();

    // 🛡️ Extra Check: Validation before dispatch
    if (formData.phone.length < 10) return alert(t("shipping_invalid_phone"));
    if (!formData.state) {
      // If state is still empty, try to set a fallback or alert
      formData.state = "Addis Ababa"; // Default fallback for local Ethiopia operations
    }

    dispatch(
      saveShippingAddress({
        ...formData,
        country: t("shipping_country"),
        addressType,
        lat: mapCenter[0],
        lng: mapCenter[1],
      })
    );
    navigate("/payment");
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 px-4 pb-20 font-sans">
      <CheckoutSteps step1 step2 />

           <div className="max-w-2xl mx-auto mt-10">
         <header className="mb-10 text-center">
           <h1 className="text-4xl font-extrabold italic uppercase tracking-tighter flex items-center justify-center gap-3">
             <MapPin className="text-primary" size={32} /> {t("shipping_delivery")}{" "}
             <span className="text-primary">{t("shipping_spot")}</span>
           </h1>
           <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.4em] mt-3 pl-2">
            {t("shipping_pin_location_hint")}
           </p>
         </header>

        <div className="space-y-10">
          {/* Map Container */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl overflow-hidden relative transition-all hover:border-gray-700">
            <AddressMap
              mapCenter={mapCenter}
              setMapCenter={setMapCenter}
              onMapClick={(lat, lng) => {
                setMapCenter([lat, lng]);
                fetchAddressFromCoords(lat, lng);
              }}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              handleSearch={handleSearch}
              isSearching={isSearching}
              handleCurrentLocation={handleCurrentLocation}
              loadingLocation={loadingLocation}
            />
          </div>

          <div className="h-[1px] bg-gradient-to-r from-transparent via-gray-800 to-transparent"></div>

          {/* Form Container */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl relative transition-all hover:border-gray-700">
            {/* Note: Ensure AddressForm inputs use bg-black/50 and border-gray-700 to match Login theme */}
            <AddressForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={submitHandler}
              addressType={addressType}
              setAddressType={setAddressType}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shipping;
