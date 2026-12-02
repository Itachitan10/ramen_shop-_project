
import { useState  , useEffect} from "react";
import Navbar from "./component/navbar";
const api_url = import.meta.env.VITE_API_URL  || "http://localhost:4000"
import Toggle_profile from "./component/toggle_profile";
import { Package,Star, Clock,Pencil,MapPin,Truck,MessageSquare,CircleHelp, CheckCircle2 ,ChevronRight,Store,Home,} from "lucide-react";


const newLocal = JSON.parse(localStorage.getItem("token"));
const jwt = newLocal;

const TABS = [
  { id: "orders", label: "Order History", icon: Package },
  { id: "track", label: "Track Order", icon: Truck },
  { id: "reviews", label: "My Reviews", icon: MessageSquare },
  { id: "help", label: "Help Center", icon: CircleHelp },
];

const ORDERS = [
  {
    id: "KR-10432",
    date: "Sep 21, 2026",
    status: "Delivered",
    items: "Tonkotsu Ramen, Gyoza (6pc)",
    total: 486,
  },
  {
    id: "KR-10411",
    date: "Sep 14, 2026",
    status: "Delivered",
    items: "Shoyu Ramen, Chashu Add-on",
    total: 312,
  },
  {
    id: "KR-10388",
    date: "Sep 3, 2026",
    status: "Cancelled",
    items: "Spicy Miso Ramen",
    total: 259,
  },
];

const STATUS_STYLES = {
  Delivered: "bg-[#edf5e9] text-[#47733c]",
  Cancelled: "bg-[#fcebea] text-[#d62828]",
  Preparing: "bg-[#fff4d6] text-[#966b12]",
  Pending: "bg-[#fff4d6] text-[#966b12]",
  Processing: "bg-[#eaf1ff] text-[#3865a8]",
  "Out for Delivery": "bg-[#eaf1ff] text-[#3865a8]",
};

const TRACKING_STEPS = [
  "Pending",
  "Processing",
  "Preparing",
  "Out for Delivery",
  "Delivered",
];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("orders");
  const [profile, setProfile] = useState({ fullName: "",email: "",  phone: "",});
  const [isOpen_profile, setIsOpen_profile] = useState(false);
  const [newpassword , set_newpasworr] = useState("")
  
useEffect(() => {
  const fetchUserInfo = async () => {
    try {
      const response = await fetch(
        `${api_url}/get_user_info`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${jwt?.token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setProfile({
          fullName: data.information.fullName || "",
          email: data.information.email || "",
          phone: data.information.phone || "",
        });

        console.log(data);
      } else {
        console.error("Fetch error:", data.message);
      }
    } catch (error) {
      console.error("Failed to fetch user information:", error);
    }
  };

  if (jwt?.token) {
    fetchUserInfo();
  }
}, []);


  return (
    <div className="min-h-screen bg-[#f7f1e5] text-[#211b16]">
      <header className="border-b border-[#e4d9c8] bg-[#fffdf8]">
        <div className="mx-auto max-w-5xl px-6 py-3 text-lg font-semibold tracking-tight">
          <Navbar token={jwt} />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <Toggle_profile isOpen={isOpen_profile}  onClose={() => setIsOpen_profile(false)} profile={profile} onSave={setProfile}
        />

        {/* Profile Header */}
        <div className="mb-6 flex flex-col items-start gap-4 rounded-2xl border border-[#e4d9c8] bg-[#fffdf8] p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ffc72c] text-lg font-semibold text-[#211b16]">
              {profile.fullName
                .split(" ")
                .map((word) => word[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>

            <div>
              <h1 className="text-base font-semibold text-[#211b16]">
                {profile.fullName}
              </h1>

              <p className="text-xs text-[#766b5e]">
                {profile.email}
              </p>

              <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#8f1d18]">
                <Star className="h-3 w-3 fill-[#ffc72y] text-[#ffc72c]" />
                Regular customer · 12 orders
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsOpen_profile(true)}
            className="flex items-center gap-1 rounded-md border border-[#e4d9c8] px-2 py-1 text-[10px] font-medium text-[#766b5e] transition hover:border-[#211b16] hover:bg-[#f7f1e5] hover:text-[#211b16]"
          >
            <Pencil className="h-2.5 w-2.5" strokeWidth={1.75} />
            Edit Profile
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_1fr]">

          {/* Sidebar */}
          <nav className="flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-visible">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1.5 text-[10px] font-medium transition ${
                    active
                      ? "bg-[#211b16] text-[#ffc72c]"
                      : "text-[#766b5e] hover:bg-[#e4d9c8] hover:text-[#211b16]"
                  }`}
                >
                  <Icon className="h-3 w-3" strokeWidth={1.75} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Content */}
          <div>

            {/* ORDER HISTORY */}
            {activeTab === "orders" && (
              <div className="space-y-2.5">
                {ORDERS.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e4d9c8] bg-[#fffdf8] p-4 shadow-sm transition hover:border-[#d8c5a8]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-medium text-[#211b16]">
                          {order.id}
                        </span>

                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[order.status]}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-[#766b5e]">
                        {order.items}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-[11px] text-[#999084]">
                        <Clock className="h-3 w-3" />
                        {order.date}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#211b16]">
                        ₱{order.total}
                      </span>

                      <ChevronRight className="h-3.5 w-3.5 text-[#c5b8a5]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TRACK ORDER */}
            {activeTab === "track" && (
              <div className="space-y-3">
                <div>
                  <h2 className="text-sm font-semibold text-[#211b16]">
                    Track Your Orders
                  </h2>
                  <p className="mt-1 text-xs text-[#766b5e]">
                    Check the current status of your orders.
                  </p>
                </div>

                {ORDERS.map((order) => {
                  const currentStep = TRACKING_STEPS.indexOf(order.status);
                  const cancelled = order.status === "Cancelled";

                  return (
                    <div
                      key={order.id}
                      className="overflow-hidden rounded-xl border border-[#e4d9c8] bg-[#fffdf8] shadow-sm"
                    >
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs font-semibold">
                              {order.id}
                            </p>
                            <p className="mt-1 text-[11px] text-[#766b5e]">
                              {order.items}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-2 py-1 text-[10px] font-medium ${STATUS_STYLES[order.status]}`}
                          >
                            {order.status}
                          </span>
                        </div>

                        {cancelled ? (
                          <div className="mt-4 rounded-lg bg-[#fcebea] p-3 text-xs text-[#d62828]">
                            This order was cancelled.
                          </div>
                        ) : (
                          <>
                            {/* DELIVERY MAP */}
                            <DeliveryMap />

                            {/* TRACKING STEPS */}
                            <div className="mt-5">
                              <div className="flex items-center justify-between">
                                {TRACKING_STEPS.map((step, index) => {
                                  const completed = index <= currentStep;

                                  return (
                                    <div
                                      key={step}
                                      className="flex flex-1 flex-col items-center"
                                    >
                                      <div
                                        className={`flex h-6 w-6 items-center justify-center rounded-full ${
                                          completed
                                            ? "bg-[#d62828] text-white"
                                            : "bg-[#e4d9c8] text-[#999084]"
                                        }`}
                                      >
                                        {completed ? (
                                          <CheckCircle2 size={13} />
                                        ) : (
                                          <span className="text-[9px]">
                                            {index + 1}
                                          </span>
                                        )}
                                      </div>

                                      <span className="mt-2 text-center text-[8px] text-[#766b5e]">
                                        {step === "Out for Delivery"
                                          ? "On the way"
                                          : step}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e4d9c8]">
                                <div
                                  className="h-full rounded-full bg-[#d62828]"
                                  style={{
                                    width: `${
                                      (currentStep /
                                        (TRACKING_STEPS.length - 1)) *
                                      100
                                    }%`,
                                  }}
                                />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* MY REVIEWS */}
            {activeTab === "reviews" && (
              <div className="rounded-xl border border-[#e4d9c8] bg-[#fffdf8] p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#8f1d18]" />
                  <h2 className="text-sm font-semibold">
                    My Reviews
                  </h2>
                </div>

                <p className="mt-2 text-xs text-[#766b5e]">
                  Your product reviews will appear here after you review an order.
                </p>

                <div className="mt-5 rounded-lg bg-[#f7f1e5] p-4 text-center">
                  <Star className="mx-auto h-6 w-6 text-[#c5b8a5]" />
                  <p className="mt-2 text-xs font-medium text-[#211b16]">
                    No reviews yet
                  </p>
                  <p className="mt-1 text-[11px] text-[#766b5e]">
                    Share your experience with your favorite ramen.
                  </p>
                </div>
              </div>
            )}

            {/* HELP CENTER */}
            {activeTab === "help" && (
              <div className="rounded-xl border border-[#e4d9c8] bg-[#fffdf8] p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <CircleHelp className="h-4 w-4 text-[#8f1d18]" />
                  <h2 className="text-sm font-semibold">
                    Help Center
                  </h2>
                </div>

                <p className="mt-2 text-xs text-[#766b5e]">
                  Need help with your Kumo Ramen order?
                </p>

                <div className="mt-4 space-y-2">
                  {[
                    {
                      title: "Where is my order?",
                      description: "Check your order status in Track Order.",
                    },
                    {
                      title: "Payment concerns",
                      description: "Get help with payment-related questions.",
                    },
                    {
                      title: "Order problems",
                      description: "Report missing or incorrect items.",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-lg border border-[#e4d9c8] p-3"
                    >
                      <p className="text-xs font-medium text-[#211b16]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[11px] text-[#766b5e]">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}

/* DELIVERY MAP */
function DeliveryMap() {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-[#e4d9c8]">
      <div className="flex items-center justify-between bg-[#f7f1e5] px-3 py-2">
        <div>
          <p className="text-[11px] font-semibold text-[#211b16]">
            Delivery Route
          </p>
          <p className="text-[9px] text-[#766b5e]">
            Route preview · Demo map
          </p>
        </div>

        <span className="rounded-full bg-white px-2 py-1 text-[9px] font-medium text-[#47733c]">
          Route Preview
        </span>
      </div>

      <div className="relative h-[230px] w-full overflow-hidden bg-[#e9eadf] sm:h-[270px]">
        {/* Map background */}
        <svg
          viewBox="0 0 700 300"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full"
        >
          {/* Land blocks */}
          <rect width="700" height="300" fill="#e9eadf" />

          <path d="M0 0 H700 V300 H0 Z" fill="#e9eadf" />

          <g fill="#dce5d1">
            <rect x="15" y="15" width="130" height="65" rx="8" />
            <rect x="180" y="12" width="105" height="70" rx="8" />
            <rect x="360" y="10" width="130" height="75" rx="8" />
            <rect x="540" y="15" width="145" height="60" rx="8" />
            <rect x="15" y="205" width="120" height="75" rx="8" />
            <rect x="180" y="215" width="125" height="70" rx="8" />
            <rect x="370" y="210" width="110" height="75" rx="8" />
            <rect x="550" y="210" width="130" height="75" rx="8" />
          </g>

          <g fill="#d8e6d8">
            <rect x="310" y="12" width="32" height="75" rx="6" />
            <rect x="500" y="210" width="32" height="75" rx="6" />
          </g>

          {/* Roads */}
          <g
            fill="none"
            stroke="#ffffff"
            strokeWidth="19"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M-20 115 H720" />
            <path d="M-20 190 H720" />
            <path d="M155 -20 V330" />
            <path d="M340 -20 V330" />
            <path d="M520 -20 V330" />
            <path d="M0 35 L700 265" />
          </g>

          {/* Road edges */}
          <g
            fill="none"
            stroke="#d4d2c6"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M-20 105 H720" />
            <path d="M-20 125 H720" />
            <path d="M-20 180 H720" />
            <path d="M-20 200 H720" />
            <path d="M145 -20 V330" />
            <path d="M165 -20 V330" />
            <path d="M330 -20 V330" />
            <path d="M350 -20 V330" />
            <path d="M510 -20 V330" />
            <path d="M530 -20 V330" />
          </g>

          {/* Road labels */}
          <g
            fill="#929487"
            fontSize="10"
            fontFamily="Arial, sans-serif"
          >
            <text x="30" y="100">Main Road</text>
            <text x="370" y="180">Market Street</text>
            <text x="175" y="45">Malibong St.</text>
            <text x="550" y="100">Town Road</text>
            <text x="30" y="225">Residential Area</text>
          </g>

          {/* Route shadow */}
          <path
            d="M105 155 C170 155 185 110 255 110 S350 155 405 155 S500 95 590 95"
            fill="none"
            stroke="#ffffff"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Route line */}
          <path
            d="M105 155 C170 155 185 110 255 110 S350 155 405 155 S500 95 590 95"
            fill="none"
            stroke="#d62828"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="none"
          />

          {/* Route direction markers */}
          <g fill="#ffffff" stroke="#d62828" strokeWidth="2">
            <circle cx="210" cy="110" r="5" />
            <circle cx="405" cy="155" r="5" />
            <circle cx="510" cy="112" r="5" />
          </g>
        </svg>

        {/* Kumo Ramen marker */}
        <div className="absolute left-[10%] top-[43%] flex -translate-y-1/2 flex-col items-center">
          <div className="rounded-lg bg-[#211b16] px-2 py-1 text-[9px] font-semibold text-white shadow-md">
            Kumo Ramen
          </div>
          <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-white bg-[#d62828] text-white shadow-lg">
            <Store size={15} />
          </div>
        </div>

        {/* Rider cart marker */}
        <div className="absolute left-[57%] top-[43%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <div className="mb-1 whitespace-nowrap rounded-lg bg-white px-2 py-1 text-[9px] font-semibold text-[#211b16] shadow-md">
            Delivery Rider
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white bg-[#ffc72c] text-[#211b16] shadow-lg">
            <Truck size={17} />
          </div>
        </div>

        {/* Customer destination */}
        <div className="absolute right-[9%] top-[23%] flex flex-col items-center">
          <div className="mb-1 whitespace-nowrap rounded-lg bg-white px-2 py-1 text-[9px] font-semibold text-[#211b16] shadow-md">
            Your Location
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-white bg-[#47733c] text-white shadow-lg">
            <Home size={15} />
          </div>
        </div>

        {/* Map zoom controls - visual only */}
        <div className="absolute bottom-3 right-3 flex flex-col overflow-hidden rounded-lg border border-[#e4d9c8] bg-white shadow-md">
          <span className="flex h-7 w-7 items-center justify-center text-sm font-semibold text-[#211b16]">
            +
          </span>
          <div className="h-px bg-[#e4d9c8]" />
          <span className="flex h-7 w-7 items-center justify-center text-sm font-semibold text-[#211b16]">
            −
          </span>
        </div>

        {/* Demo label */}
        <div className="absolute bottom-3 left-3 rounded-md bg-white/90 px-2 py-1 text-[8px] text-[#766b5e] shadow-sm">
          Illustrative route · Not live GPS
        </div>
      </div>

      {/* Map legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-[#fffdf8] px-3 py-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#d62828]" />
          <span className="text-[9px] text-[#766b5e]">
            Restaurant
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffc72c]" />
          <span className="text-[9px] text-[#766b5e]">
            Rider
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#47733c]" />
          <span className="text-[9px] text-[#766b5e]">
            Destination
          </span>
        </div>
      </div>
    </div>
  );
}
