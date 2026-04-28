import React, { useState } from "react";
import { Mail, MapPin, Send, Clock, Headphones, Phone } from "lucide-react";
import { toast } from "react-hot-toast";
import { BASE_URL } from "../config";
import { useTranslation } from "react-i18next";

const Contact = () => {
  const { t } = useTranslation();
    // ✅ Environment variables for Email & Phone
  const supportEmail =
    import.meta.env.VITE_SUPPORT_EMAIL || "support@swadkart.com";
  const supportPhone = "+91 98765 43210";

  // 📝 Form State
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  // 🔄 Handle Input Change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 🚀 Handle Form Submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.subject || !formData.message) {
      return toast.error(t("contact_fields_required"));
    }

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/v1/users/contact-support`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || t("contact_dispatch_success"));
        setFormData({ name: "", subject: "", message: "" }); // Reset form
      } else {
        toast.error(data.message || t("contact_send_failed"));
      }
    } catch (error) {
      toast.error(t("contact_network_error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20 px-6 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 border border-primary/20 rounded-full text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-6">
            <Headphones size={14} /> {t("contact_live_support")}
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold italic uppercase tracking-tighter mb-4">
            {t("contact_get_in_touch")}{" "}
            <span className="text-primary">{t("contact_touch")}</span>
          </h1>
          <p className="text-gray-500 max-w-2xl mx-auto font-medium text-sm md:text-base leading-relaxed italic">
            {t("contact_how_can_we_help")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Quick Contact Cards */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-gray-900 border border-gray-800 p-8 rounded-[2rem] space-y-8 shadow-2xl h-full">
              {/* Email Section */}
              <div className="flex items-center gap-4 group">
                <div className="h-12 w-12 bg-black/50 rounded-xl flex items-center justify-center text-primary border border-gray-800 group-hover:border-primary/50 transition-colors">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                    {t("contact_email_label")}
                  </p>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="text-sm font-bold text-gray-300 hover:text-white transition-colors"
                  >
                    {supportEmail}
                  </a>
                </div>
              </div>

              {/* Phone Section */}
              <div className="flex items-center gap-4 group">
                <div className="h-12 w-12 bg-black/50 rounded-xl flex items-center justify-center text-green-500 border border-gray-800 group-hover:border-green-500/50 transition-colors">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                    {t("contact_support_line")}
                  </p>
                  <a
                    href={`tel:${supportPhone}`}
                    className="text-sm font-bold text-gray-300 hover:text-white transition-colors"
                  >
                    {supportPhone}
                  </a>
                </div>
              </div>

              {/* Service Hours */}
              <div className="flex items-center gap-4 group">
                <div className="h-12 w-12 bg-black/50 rounded-xl flex items-center justify-center text-blue-500 border border-gray-800 group-hover:border-blue-500/50 transition-colors">
                  <Clock size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                    {t("contact_service_hours")}
                  </p>
                   <p className="text-sm font-bold text-gray-300">
                    {t("contact_hours") || "10:00 AM - 11:00 PM"}
                  </p>
                </div>
              </div>

              {/* HQ Location */}
              <div className="flex items-center gap-4 group">
                <div className="h-12 w-12 bg-black/50 rounded-xl flex items-center justify-center text-orange-500 border border-gray-800 group-hover:border-orange-500/50 transition-colors">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                    {t("contact_hq_label")}
                  </p>
                   <p className="text-sm font-bold text-gray-300">
                    {t("contact_hq_address", "Addis Ababa, Ethiopia")}
                   </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Section */}
          <div className="lg:col-span-2 bg-gray-900 border border-gray-800 p-10 md:p-12 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>

            <h2 className="text-3xl font-extrabold italic uppercase tracking-tighter mb-8 flex items-center gap-3">
              <div className="h-8 w-1.5 bg-primary rounded-full"></div>{" "}
              {t("contact_send_message")}
            </h2>

            <form
              onSubmit={handleFormSubmit}
              className="space-y-6 relative z-10"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-2">
                    {t("contact_name_label")}
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t("contact_name_placeholder")}
                    className="w-full bg-black/50 border border-gray-700 rounded-xl p-4 text-sm font-bold text-white focus:border-primary focus:outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-2">
                    {t("contact_subject_label")}
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder={t("contact_subject_placeholder")}
                    className="w-full bg-black/50 border border-gray-700 rounded-xl p-4 text-sm font-bold text-white focus:border-primary focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-2">
                  {t("contact_message_label")}
                </label>
                <textarea
                  rows="5"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t("contact_msg_placeholder")}
                  className="w-full bg-black/50 border border-gray-700 rounded-[1.5rem] p-6 text-sm font-bold text-white focus:border-primary focus:outline-none transition-all resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group w-full bg-primary hover:bg-[#fe5000] text-white py-4 rounded-xl font-extrabold text-xs uppercase tracking-[0.3em] transition-all duration-500 flex items-center justify-center gap-3 shadow-lg shadow-primary/20 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? t("contact_dispatching") : t("contact_send_btn")}
                <Send
                  size={18}
                  className={`${
                    loading
                      ? "hidden"
                      : "group-hover:translate-x-2 group-hover:-translate-y-1 transition-transform"
                  }`}
                />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
