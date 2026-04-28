import React from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, FileText, HelpCircle, Shield, Info } from "lucide-react";
import { useTranslation } from "react-i18next";

const InfoPage = () => {
  const { t } = useTranslation();
  const { type } = useParams();

     // 📝 DATA STORE: Theme consistent icons and text
  const contentData = {
      "about-us": {
      title: t("info_about_title"),
      icon: <Info size={40} className="text-primary" />,
      text: t("info_about_text"),
      details: [
        t("info_about_started"),
        t("info_about_hq"),
        t("info_about_partners"),
       ],
     },
    faq: {
      title: t("info_faq_title"),
      icon: <HelpCircle size={40} className="text-primary" />,
      text: t("info_faq_text"),
      questions: [
        {
          q: t("info_q1"),
          a: t("info_a1"),
         },
        {
          q: t("info_q2"),
          a: t("info_a2"),
         },
        {
          q: t("info_q3"),
          a: t("info_a3"),
         },
       ],
     },
    terms: {
      title: t("info_terms_title"),
      icon: <FileText size={40} className="text-primary" />,
      text: t("info_terms_text"),
      details: [
        t("info_terms_age"),
        t("info_terms_payment"),
        t("info_terms_abuse"),
       ],
     },
    privacy: {
      title: t("info_privacy_title"),
      icon: <Shield size={40} className="text-primary" />,
      text: t("info_privacy_text"),
      details: [
        t("info_privacy_encrypted"),
        t("info_privacy_no_sell"),
        t("info_privacy_secure"),
       ],
     },
    help: {
      title: t("info_help_title"),
      icon: <HelpCircle size={40} className="text-primary" />,
      text: t("info_help_text"),
      details: [
        t("info_help_call"),
        t("info_help_email"),
        t("info_help_chat"),
       ],
     },
  };

  const data = contentData[type];

  if (!data) {
    return (
       <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center pt-20 font-sans">
         <div className="bg-gray-900 p-10 rounded-2xl border border-gray-800 shadow-2xl text-center">
           <h2 className="text-3xl font-extrabold text-primary uppercase italic tracking-tighter mb-4">
             {t("info_404_title")}
           </h2>
           <Link
             to="/"
             className="text-gray-500 font-bold hover:text-white transition-all uppercase text-xs tracking-widest border-b border-gray-800 pb-1"
           >
             {t("info_go_back")}
           </Link>
         </div>
       </div>
     );
  }

  return (
      <div className="min-h-screen bg-black text-white pt-28 pb-20 px-6 font-sans">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <Link
            to="/"
            className="flex items-center gap-2 text-gray-500 hover:text-primary transition-all mb-10 w-fit font-bold uppercase text-[10px] tracking-widest group"
          >
            <ArrowLeft
              size={16}
              className="group-hover:-translate-x-1 transition-transform"
             />{" "}
             {t("info_back_to_home")}
           </Link>

            {/* Header Section - Premium Gray-900 Card */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-10 mb-10 relative overflow-hidden shadow-2xl">
              {/* subtle glow effect */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

               <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                 <div className="bg-black/50 p-5 rounded-2xl border border-gray-700 shadow-xl flex-shrink-0">
                   {data.icon}
                 </div>
                 <div className="text-center md:text-left">
                    <h1 className="text-4xl md:text-5xl font-extrabold uppercase italic tracking-tighter text-white">
                      {data.title}
                    </h1>
                     <p className="text-gray-500 mt-2 text-sm font-bold uppercase tracking-widest">
                       {t("info_official_info")}
                     </p>
                   </div>
                 </div>
                </div>

                 {/* Content Section - Pure Dark Card */}
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 md:p-12 shadow-2xl transition-all hover:border-gray-700">
                    <p className="text-xl text-gray-300 leading-relaxed mb-10 border-l-4 border-primary pl-6 font-medium italic">
                      {data.text}
                    </p>

                     {/* Specific Rendering Logic */}
                     {data.details && (
                       <ul className="space-y-4">
                         {data.details.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-center gap-4 text-gray-400 bg-black/40 p-5 rounded-xl border border-gray-800 transition-all hover:border-gray-700 group"
                             >
                                <span className="w-2 h-2 bg-primary rounded-full group-hover:scale-125 transition-transform"></span>
                                <span className="font-medium text-sm md:text-base">
                                  {item}
                                </span>
                               </li>
                            ))}
                           </ul>
                          )}

                        {data.questions && (
                           <div className="space-y-6">
                             {data.questions.map((q, idx) => (
                                <div
                                  key={idx}
                                  className="bg-black/40 p-6 rounded-2xl border border-gray-800 hover:border-primary/20 transition-all"
                                 >
                                 <h3 className="font-extrabold text-white text-lg mb-3 flex items-start gap-3">
                                       <span className="text-primary italic">{t(`info_q${idx + 1}`)}</span> {q.q}
                                     </h3>
                                     <p className="text-gray-400 pl-8 leading-relaxed text-sm md:text-base">
                                       {q.a}
                                     </p>
                                    </div>
                                     ))}
                                   </div>
                                )}
                            </div>

                                  {/* Footer info inside InfoPage */}
                                   <p className="text-center mt-12 text-[10px] text-gray-600 font-bold uppercase tracking-[0.4em]">
                                      {t("info_last_updated")}
                                   </p>
                               </div>
                             </div>
                          );
                       };

export default InfoPage;
