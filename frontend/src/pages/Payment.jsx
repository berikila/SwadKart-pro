import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { savePaymentMethod } from "../redux/cartSlice";
import CheckoutSteps from "../components/CheckoutSteps";
import { CreditCard, Banknote, ArrowRight, ShieldCheck } from "lucide-react";

const Payment = () => {
  const { shippingAddress } = useSelector((state) => state.cart);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const [paymentMethod, setPaymentMethod] = useState("Chapa");

   // Redirect if address is missing
  useEffect(() => {
    if (!shippingAddress || !shippingAddress.address) {
      navigate("/shipping");
     }
   }, [shippingAddress, navigate]);

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(paymentMethod));
    navigate("/placeorder");
   };

  return (
     <div className="min-h-screen bg-black text-white pt-24 px-4 md:px-10 pb-20 font-sans">
       <CheckoutSteps step1 step2 step3 />

       <div className="max-w-xl mx-auto mt-10">
         <header className="mb-10 text-center">
             <h1 className="text-4xl font-extrabold italic uppercase tracking-tighter flex items-center justify-center gap-3">
               <CreditCard className="text-primary" size={32} /> {t("payment_mode")}{" "}
               <span className="text-primary">Payment</span>
             </h1>
             <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.4em] mt-2 pl-2">
              {t("payment_choose_how_to_pay")}
             </p>
         </header>

         <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 shadow-2xl space-y-8 relative overflow-hidden">
           {/* Security Badge - Polished */}
           <div className="flex items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-widest text-green-500/80 mb-2 bg-green-500/5 py-2 rounded-full border border-green-500/10">
              <ShieldCheck size={14} /> {t("payment_secure_transaction")}
            </div>

           <form onSubmit={submitHandler} className="space-y-4">

             {/* ============================================ */}
             {/* CHAPA — Ethiopian Payment Gateway (Default)  */}
             {/* ============================================ */}
             <label
              className={`flex items-center gap-5 p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                paymentMethod === "Chapa"
                   ? "bg-primary/5 border-primary shadow-lg shadow-primary/10"
                   : "bg-black/50 border-gray-700 hover:border-gray-600"
               }`}
             >
               <div className="relative flex items-center justify-center">
                 <input
                  type="radio"
                  name="paymentMethod"
                  value="Chapa"
                  checked={paymentMethod === "Chapa"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-5 h-5 accent-primary cursor-pointer"
                 />
               </div>
               <div
                className={`p-3 rounded-xl transition-colors ${
                  paymentMethod === "Chapa"
                     ? "bg-primary text-white"
                     : "bg-gray-800 text-gray-500"
                 }`}
               >
                 <CreditCard size={24} />
               </div>
               <div className="flex-1">
                 <span className="block font-extrabold uppercase italic tracking-tight text-lg">
                   {t("payment_chapa_online")}
                 </span>
                 <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                  Chapa • Telebirr • CBE • Cards • Wallets
                 </span>
               </div>
             </label>

             {/* ============================================ */}
             {/* COD — Cash on Delivery                     */}
             {/* ============================================ */}
             <label
              className={`flex items-center gap-5 p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                paymentMethod === "COD"
                   ? "bg-primary/5 border-primary shadow-lg shadow-primary/10"
                   : "bg-black/50 border-gray-700 hover:border-gray-600"
               }`}
             >
               <div className="relative flex items-center justify-center">
                 <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-5 h-5 accent-primary cursor-pointer"
                 />
               </div>
               <div
                className={`p-3 rounded-xl transition-colors ${
                  paymentMethod === "COD"
                     ? "bg-primary text-white"
                     : "bg-gray-800 text-gray-500"
                 }`}
               >
                 <Banknote size={24} />
               </div>
               <div className="flex-1">
                 <span className="block font-extrabold uppercase italic tracking-tight text-lg">
                    {t("payment_cash_on_delivery")}
                  </span>
                 <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                   {t("payment_cod_desc")}
                  </span>
               </div>
             </label>

             <div className="pt-6">
               <button
                type="submit"
                className="w-full bg-primary hover:bg-[#ff4d00] text-white font-bold uppercase text-xs tracking-[0.2em] py-4 rounded-xl shadow-lg shadow-primary/25 flex justify-center items-center gap-2 transition-all active:scale-[0.98] group"
                >
                 {t("payment_next_review_order")}{" "}
                  <ArrowRight
                  size={18}
                  className="group-hover:translate-x-2 transition-transform"
                 />
               </button>
             </div>
           </form>
         </div>

         {/* Footer info */}
         <p className="text-center text-[9px] text-gray-600 font-bold uppercase tracking-[0.3em] mt-8 px-10 leading-loose">
          {t("payment_terms")}
         </p>
       </div>
     </div>
   );
};

export default Payment;
