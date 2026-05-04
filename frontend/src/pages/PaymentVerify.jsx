import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BASE_URL } from "../config";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

const PaymentVerify = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("verifying"); // 'verifying' | 'success' | 'failed'
  const [txRef, setTxRef] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const tx_ref = searchParams.get("tx_ref");

    if (!tx_ref) {
      navigate("/");
      return;
     }

    setTxRef(tx_ref);

    const verify = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/v1/payment/chapa/verify/${tx_ref}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("userInfo") ? JSON.parse(localStorage.getItem("userInfo")).token : ""}`,
            },
          });

        const data = await res.json();

        if (data.success && data.status === "success") {
          setStatus("success");
          setTimeout(() => navigate("/myorders"), 4000);
          } else {
          setStatus("failed");
          setTimeout(() => navigate("/cart"), 4000);
          }
        } catch (error) {
        console.error("Payment verification error:", error);
        setStatus("failed");
        setTimeout(() => navigate("/cart"), 4000);
        }
      };

    verify();
   }, [searchParams, navigate]);

  return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center space-y-6">

          {/* Verifying State */}
          {status === "verifying" && (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <Loader2 size={48} className="text-primary animate-spin" />
                </div>
                <h2 className="text-2xl font-extrabold uppercase tracking-tight">
                  {t("payment_verifying")}
                </h2>
                <p className="text-gray-400 text-sm">
                  {t("payment_verifying_desc")}
                </p>
                {txRef && (
                    <p className="text-[10px] text-gray-600 font-mono">
                    TX: {txRef.slice(0, 20)}...
                    </p>
                  )}
                </div>
              )}

          {/* Success State */}
          {status === "success" && (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <CheckCircle size={64} className="text-green-500" />
                </div>
                <h2 className="text-3xl font-extrabold uppercase tracking-tight text-green-500">
                  {t("payment_success")}
                </h2>
                <p className="text-gray-300 text-lg">
                  {t("payment_success_desc")}
                </p>
                <p className="text-sm text-gray-400">
                  {t("payment_redirecting_orders")}
                </p>
                </div>
              )}

          {/* Failed State */}
          {status === "failed" && (
              <div className="space-y-4">
                <div className="flex justify-center">
                  <XCircle size={64} className="text-red-500" />
                </div>
                <h2 className="text-3xl font-extrabold uppercase tracking-tight text-red-500">
                  {t("payment_failed")}
                </h2>
                <p className="text-gray-300 text-lg">
                  {t("payment_failed_desc")}
                </p>
                <p className="text-sm text-gray-400">
                  {t("payment_redirecting_cart")}
                </p>
                </div>
              )}

        </div>
      </div>
    );
};

export default PaymentVerify;
