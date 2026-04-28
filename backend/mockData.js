import { config } from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

config({ path: path.join(__dirname, ".env") });

// Dynamic imports after dotenv is loaded (ES modules hoist static imports)

const restaurantLogos = [
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1662707830607-cfc348a76676e?w=600&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1567237601438-db102dd04d49?w=600&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1583287737099-c3a6e8bda441?w=600&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1617300742765-22b4d5b1da59?w=600&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=60",
];

const mockUsers = [
  { name: "Aarav Sharma", email: "aarav@example.com", phone: "9876543210", password: "test123", role: "user" },
  { name: "Priya Patel", email: "priya@example.com", phone: "9876543211", password: "test123", role: "user" },
  { name: "Rohan Gupta", email: "rohan@example.com", phone: "9876543212", password: "test123", role: "user" },
  { name: "Sneha Reddy", email: "sneha@example.com", phone: "9876543213", password: "test123", role: "user" },
  { name: "Karan Singh", email: "karan@example.com", phone: "9876543214", password: "test123", role: "user" },
  { name: "Chef Vikram", email: "vikram@restaurant.com", phone: "9876543220", password: "owner123", role: "restaurant_owner" },
  { name: "Chef Anjali", email: "anjali@restaurant.com", phone: "9876543221", password: "owner123", role: "restaurant_owner" },
  { name: "Rider Amit", email: "amit@rider.com", phone: "9876543230", password: "rider123", role: "delivery_partner" },
  { name: "Rider Deepika", email: "deepika@rider.com", phone: "9876543231", password: "rider123", role: "delivery_partner" },
  { name: "Rider Suresh", email: "suresh@rider.com", phone: "9876543232", password: "rider123", role: "delivery_partner" },
];

const mockRestaurants = [
  { name: "Fikir Cafe", image: restaurantLogos[0], description: "Traditional Ethiopian cuisines including misir wot, tibs, and injera platters", address: "Bole Sub City, Addis Ababa", rating: 4.5, numReviews: 234, isOpenNow: true, openingTime: "11:00", closingTime: "23:00" },
  { name: "Bethelm Ketema Kitchen", image: restaurantLogos[1], description: "Classic Ethiopian meals: doro wot, kitfo, gomen, and fresh injera daily", address: "Piassa Sub City, Addis Ababa", rating: 4.7, numReviews: 312, isOpenNow: true, openingTime: "07:00", closingTime: "22:00" },
  { name: "Buna Bet Coffee & Eats", image: restaurantLogos[2], description: "Ethiopian-Italian fusion: pasta with wot sauce, espresso, and pastries", address: "Mexico, Addis Ababa", rating: 4.2, numReviews: 189, isOpenNow: false, openingTime: "12:00", closingTime: "00:00" },
  { name: "BeYenu Restaurant", image: restaurantLogos[3], description: "Modern Ethiopian-Asian: fast injera wraps, shiro bowls, specialty coffees", address: "Bole Medhin, Addis Ababa", rating: 4.3, numReviews: 156, isOpenNow: true, openingTime: "10:00", closingTime: "22:30" },
  { name: "Hana Sweets & Bakery", image: restaurantLogos[4], description: "Homemade honey cake (enkeye), fresh bun, premium Ethiopian coffee", address: "Kazanchis, Addis Ababa", rating: 4.8, numReviews: 98, isOpenNow: true, openingTime: "09:00", closingTime: "21:00" },
  { name: "Tikil Gomen House", image: restaurantLogos[5], description: "Authentic home-cooked Ethiopian: tikil gomen, leb leb, shiro fit-fit, more", address: "CMC / Arada, Addis Ababa", rating: 4.1, numReviews: 276, isOpenNow: true, openingTime: "08:00", closingTime: "23:30" },
];

const mockProducts = [
  // Fikir Cafe - index 0..4 (owner: vikram)
  { name: "Margherita Pizza", category: "Pizza", price: 299, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1574071318508-1c834114cdcd?w=600&auto=format&fit=crop&q=60", description: "Classic pizza with tomato sauce, mozzarella and fresh basil", variants: [{ name: "Small", price: 299 }, { name: "Medium", price: 499 }, { name: "Large", price: 699 }], addons: [{ name: "Extra Cheese", price: 79 }, { name: "Olives", price: 49 }], countInStock: 200, orderIndex: 1 },
  { name: "Pepperoni Pizza", category: "Pizza", price: 399, isVeg: false, isRecommended: true, image: "https://images.unsplash.com/photo-1628840042765-356e0dfab8f2?w=600&auto=format&fit=crop&q=60", description: "Loaded with spicy pepperoni and melted mozzarella", variants: [{ name: "Small", price: 399 }, { name: "Medium", price: 599 }, { name: "Large", price: 799 }], addons: [{ name: "Extra Cheese", price: 79 }, { name: "Mushrooms", price: 59 }], countInStock: 150, orderIndex: 2 },
  { name: "Fettuccine Alfredo", category: "Pasta", price: 349, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1645112411341-8c7e8db0ca35?w=600&auto=format&fit=crop&q=60", description: "Creamy alfredo sauce with fresh fettuccine pasta", variants: [{ name: "Regular", price: 349 }, { name: "Large", price: 499 }], addons: [{ name: "Grilled Chicken", price: 99 }, { name: "Shrimp", price: 129 }], countInStock: 100, orderIndex: 3 },
  { name: "Bruschetta", category: "Starters", price: 199, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1572695157366-5e585b44923c?w=600&auto=format&fit=crop&q=60", description: "Toasted bread topped with fresh tomatoes, garlic and basil", variants: [{ name: "2 pcs", price: 199 }, { name: "4 pcs", price: 329 }], addons: [], countInStock: 80, orderIndex: 4 },
  { name: "Tiramisu", category: "Dessert", price: 179, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1571877226225-4d0447843d9e?w=600&auto=format&fit=crop&q=60", description: "Classic Italian dessert with espresso-soaked ladyfingers and mascarpone", variants: [], addons: [], countInStock: 50, orderIndex: 5 },
  // Bethelm Ketema Kitchen - index 5..9 (owner: abel)
  { name: "Misir Wot", category: "Thali", price: 249, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1648645860079-ddcbb57e3ac7?w=600&auto=format&fit=crop&q=60", description: "Spicy red lentil stew simmered in berbere sauce, served with injera", variants: [{ name: "Regular", price: 249 }, { name: "Grand Thali (4 baati)", price: 349 }], addons: [{ name: "Raita", price: 39 }, { name: "Achar", price: 19 }], countInStock: 120, orderIndex: 1 },
  { name: "Doro Wot", category: "Curry", price: 299, isVeg: false, isRecommended: true, image: "https://images.unsplash.com/photo-1603894584373-5ac82b8ae314?w=600&auto=format&fit=crop&q=60", description: "Tender chicken in spiced berbere sauce, slow-cooked traditional recipe", variants: [{ name: "Normal", price: 299 }, { name: "Jatra (Large)", price: 449 }], addons: [{ name: "2 Naan", price: 59 }, { name: "Rice", price: 69 }], countInStock: 80, orderIndex: 2 },
  { name: "Gatte ki Sabzi", category: "Curry", price: 199, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1567188340884-fe2441de6362?w=600&auto=format&fit=crop&q=60", description: "Gram flour dumplings in spiced yogurt gravy", variants: [], addons: [{ name: "Steamed Rice", price: 59 }], countInStock: 100, orderIndex: 3 },
  { name: "Mawa Kachori", category: "Snacks", price: 149, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1689442017837-e1a62a3499ab?w=600&auto=format&fit=crop&q=60", description: "Crispy deep-fried kachori stuffed with rich mawa and dry fruits", variants: [{ name: "2 pcs", price: 149 }, { name: "4 pcs", price: 269 }], addons: [], countInStock: 60, orderIndex: 4 },
  { name: "Ras Malai", category: "Dessert", price: 129, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1593708862473-6eeb3bfc9e24?w=600&auto=format&fit=crop&q=60", description: "Soft cottage cheese balls soaked in sweetened condensed milk", variants: [{ name: "2 pcs", price: 129 }, { name: "4 pcs", price: 229 }], addons: [], countInStock: 40, orderIndex: 5 },
  // Buna Bet Coffee & Eats - index 10..13 (owner: vikram)
  { name: "Chicken Tacos (3 pcs)", category: "Tacos", price: 279, isVeg: false, isRecommended: true, image: "https://images.unsplash.com/photo-1565299585323-080d088c68f3?w=600&auto=format&fit=crop&q=60", description: "Soft tacos filled with seasoned chicken, fresh salsa and guacamole", variants: [{ name: "2 pcs", price: 199 }, { name: "3 pcs", price: 279 }, { name: "5 pcs", price: 429 }], addons: [{ name: "Extra Guacamole", price: 69 }, { name: "Jalapenos", price: 29 }], countInStock: 100, orderIndex: 1 },
  { name: "Chicken Burrito Bowl", category: "Bowls", price: 329, isVeg: false, isRecommended: true, image: "https://images.unsplash.com/photo-1626700892051-4d5e20f6c2a1?w=600&auto=format&fit=crop&q=60", description: "Rice bowl with chicken, beans, sour cream and salsa", variants: [{ name: "Regular", price: 329 }, { name: "Supreme", price: 449 }], addons: [{ name: "Extra Cheese", price: 49 }, { name: "Salsa Verde", price: 39 }], countInStock: 80, orderIndex: 2 },
  { name: "Nachos Supreme", category: "Snacks", price: 249, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1513456852971-30c0b84d3939?w=600&auto=format&fit=crop&q=60", description: "Crispy nachos loaded with cheese sauce, beans and jalapenos", variants: [{ name: "Regular", price: 249 }, { name: "Large", price: 379 }], addons: [{ name: "Chicken", price: 89 }, { name: "Guacamole", price: 59 }], countInStock: 90, orderIndex: 3 },
  { name: "Churros (6 pcs)", category: "Dessert", price: 149, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1624376308753-41ffa6ed02a7?w=600&auto=format&fit=crop&q=60", description: "Crispy fried dough sticks rolled in cinnamon sugar with chocolate dip", variants: [], addons: [{ name: "Chocolate Dip", price: 39 }, { name: "Caramel Sauce", price: 39 }], countInStock: 60, orderIndex: 4 },
  // BeYenu Restaurant - index 14..17 (owner: anjali)
  { name: "Hakka Noodles", category: "Noodles", price: 199, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1583796455702-8e9ae20637a1?w=600&auto=format&fit=crop&q=60", description: "Stir-fried noodles with vegetables in soy and chili sauce", variants: [{ name: "Regular", price: 199 }, { name: "Large", price: 299 }], addons: [{ name: "Paneer", price: 69 }, { name: "Chicken", price: 89 }], countInStock: 150, orderIndex: 1 },
  { name: "Butter Chicken Noodles", category: "Noodles", price: 249, isVeg: false, isRecommended: false, image: "https://images.unsplash.com/photo-1630174837254-32dc7e45a4cc?w=600&auto=format&fit=crop&q=60", description: "Hakka noodles tossed in rich butter chicken gravy", variants: [{ name: "Regular", price: 249 }, { name: "Large", price: 349 }], addons: [], countInStock: 100, orderIndex: 2 },
  { name: "Veg Dim Sum (8 pcs)", category: "Dim Sum", price: 279, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1496116216545-3e20f7a6de1?w=600&auto=format&fit=crop&q=60", description: "Steamed dumplings filled with cabbage, mushrooms and spices", variants: [], addons: [{ name: "Sweet Chili Sauce", price: 29 }], countInStock: 80, orderIndex: 3 },
  { name: "Mango Pudding", category: "Dessert", price: 99, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1504027872610-7aa3daf5f271?w=600&auto=format&fit=crop&q=60", description: "Silky smooth mango custard with a hint of lime", variants: [], addons: [], countInStock: 40, orderIndex: 4 },
  // Sugar Rush - index 18..21 (owner: vikram)
  { name: "Red Velvet Cake (1 kg)", category: "Cakes", price: 599, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=60", description: "Rich red velvet sponge with cream cheese frosting", variants: [{ name: "500g", price: 349 }, { name: "1 kg", price: 599 }, { name: "2 kg", price: 999 }], addons: [{ name: "Custom Message", price: 0 }, { name: "Candles", price: 29 }], countInStock: 30, orderIndex: 1 },
  { name: "Chocolate Lava Cake", category: "Desserts", price: 179, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1617300847580-bdda8b5a92ee?w=600&auto=format&fit=crop&q=60", description: "Warm chocolate cake with a molten gooey center, served with gelato", variants: [{ name: "Single", price: 179 }, { name: "Couple (2 pcs)", price: 299 }], addons: [{ name: "Extra Gelato Scoop", price: 49 }], countInStock: 50, orderIndex: 2 },
  { name: "New York Cheesecake", category: "Cakes", price: 699, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1524351195629-2e62ed27eae1?w=600&auto=format&fit=crop&q=60", description: "Classic creamy cheesecake with graham cracker crust", variants: [{ name: "Slice", price: 149 }, { name: "Whole Cake", price: 699 }], addons: [], countInStock: 25, orderIndex: 3 },
  { name: "Artisan Cold Brew", category: "Beverages", price: 149, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1461029167839-0bfc9c472e99?w=600&auto=format&fit=crop&q=60", description: "Slow-steeped cold brew coffee with smooth chocolate notes", variants: [{ name: "Small", price: 119 }, { name: "Large", price: 149 }], addons: [{ name: "Oat Milk", price: 29 }, { name: "Caramel Syrup", price: 39 }], countInStock: 100, orderIndex: 4 },
  // Tikil Gomen House - index 22..26 (owner: anjali)
  { name: "Chicken Biryani", category: "Biryani", price: 249, isVeg: false, isRecommended: true, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=60", description: "Aromatic basmati rice layered with spiced chicken and slow-cooked dum style", variants: [{ name: "Half Plate", price: 179 }, { name: "Full Plate", price: 249 }, { name: "Double Biryani", price: 399 }], addons: [{ name: "Raita", price: 39 }, { name: "Mirchi Ka Salan", price: 49 }], countInStock: 150, orderIndex: 1 },
  { name: "Paneer Butter Masala", category: "Curry", price: 219, isVeg: true, isRecommended: true, image: "https://images.unsplash.com/photo-1631452689973-fd0e96b37567?w=600&auto=format&fit=crop&q=60", description: "Cottage cheese cubes in rich tomato and butter gravy", variants: [{ name: "Normal", price: 219 }, { name: "Large", price: 349 }], addons: [{ name: "Naan (3 pcs)", price: 79 }, { name: "Jeera Rice", price: 69 }], countInStock: 120, orderIndex: 2 },
  { name: "Tandoori Chicken", category: "Tandoori", price: 299, isVeg: false, isRecommended: true, image: "https://images.unsplash.com/photo-1610054161348-b77ff4e492dc?w=600&auto=format&fit=crop&q=60", description: "Chicken pieces marinated in yogurt and spices, roasted in clay tandoor", variants: [{ name: "Half Piece", price: 179 }, { name: "Full Chicken", price: 349 }], addons: [{ name: "Chutney", price: 29 }], countInStock: 80, orderIndex: 3 },
  { name: "Gulab Jamun (6 pcs)", category: "Dessert", price: 99, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1601308457327-d0ea2a29fa09?w=600&auto=format&fit=crop&q=60", description: "Soft milk dumplings soaked in sweet rose-flavored sugar syrup", variants: [], addons: [], countInStock: 100, orderIndex: 4 },
  { name: "Ethiopian Hand-Drip Coffee", category: "Beverages", price: 39, isVeg: true, isRecommended: false, image: "https://images.unsplash.com/photo-1572490158493-18b6ea7cb3a4?w=600&auto=format&fit=crop&q=60", description: "Traditional jebena-brewed coffee from Sidamo beans, served with popcorn or sugar cubes", variants: [{ name: "Cup", price: 39 }, { name: "Pot (4 cups)", price: 129 }], addons: [], countInStock: 200, orderIndex: 5 },
];

const randomOrder = (mongooseMod) => {
  const statuses = ["Placed", "Preparing", "Ready", "Out for Delivery", "Delivered"];
  const nameList = ["Aarav Sharma", "Priya Patel", "Rohan Gupta"];
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  const itemsCount = Math.floor(Math.random() * 3) + 1;
  const orderItems = [];
  for (let i = 0; i < itemsCount; i++) {
    const product = mockProducts[Math.floor(Math.random() * mockProducts.length)];
    orderItems.push({
      name: product.name,
      qty: Math.floor(Math.random() * 3) + 1,
      image: product.image,
      price: product.price,
      product: new mongooseMod.Types.ObjectId(),
      restaurant: new mongooseMod.Types.ObjectId(),
    });
  }
  const total = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  return {
    deliveryPartner: null,
    paymentMethod: "Razorpay",
    deliveryStatus: ["None", "Assigned", "Accepted", "Out for Delivery", "Delivered"][Math.floor(Math.random() * 5)],
    deliveryOTP: Math.floor(100000 + Math.random() * 900000),
    orderStatus: status,
    isPaid: true,
    isDelivered: status === "Delivered",
    paidAt: status !== "Placed" ? new Date(Date.now() - Math.random() * 86400000 * 7) : null,
    deliveredAt: status === "Delivered" ? new Date(Date.now() - Math.random() * 86400000 * 3) : null,
    orderItems,
    shippingAddress: {
      fullName: nameList[Math.floor(Math.random() * 3)],
      address: (Math.floor(Math.random() * 999)) + " Kebele Sub City, Addis Ababa",
      city: "Addis Ababa",
      postalCode: "3020" + String(Math.floor(Math.random() * 999)).padStart(3, "0"),
      country: "Ethiopia",
      state: "Addis Ababa",
      phone: "9876543" + String(Math.floor(Math.random() * 9999)).padStart(4, "0"),
      lat: 26.9124 + Math.random() * 0.1,
      lng: 75.7873 + Math.random() * 0.1,
    },
    itemsPrice: orderItems.reduce((s, i) => s + i.price * i.qty, 0),
    taxPrice: Math.round(total * 0.05 * 100) / 100,
    shippingPrice: 39,
    totalPrice: total + 39,
  };
};

async function seedMockData() {
  const mongooseMod = await import("mongoose");
  const bcrypt = await import("bcryptjs");
  const User = (await import("./models/userModel.js")).default;
  const Restaurant = (await import("./models/restaurantModel.js")).default;
  const Product = (await import("./models/productModel.js")).default;
  const Order = (await import("./models/orderModel.js")).default;

  mongooseMod.default.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB\n");

  // Clear mock data (not existing seed users)
  const emails = mockUsers.map(u => u.email);
  const existingOwners = await User.find({ email: { $in: emails } });
  if (existingOwners.length > 0) {
    await User.deleteMany({ email: { $in: emails } });
    console.log("Cleared existing mock users");
  }

  // Create users with hashed passwords
  const hashedUsers = mockUsers.map(u => ({ ...u, password: bcrypt.default.hashSync(u.password, 10) }));
  const insertedUsers = await User.insertMany(hashedUsers);
  console.log("Created " + insertedUsers.length + " mock users\n");

  // Map owner emails to user IDs
  const userIdMap = {};
  for (const u of insertedUsers) {
    userIdMap[u.email] = u._id;
  }

  // Determine owner for each restaurant: pairs [vikram, anjali, vikram, anjali, vikram, anjali]
  const restaurantOwners = ["vikram@restaurant.com", "anjali@restaurant.com"];
  const mockRestaurantsWithOwners = mockRestaurants.map((r, i) => ({
    ...r,
    owner: userIdMap[restaurantOwners[i % 2]],
  }));

  const insertedRestaurants = await Restaurant.insertMany(mockRestaurantsWithOwners);
  console.log("Created " + insertedRestaurants.length + " restaurants");

  // Create products linked to owners by index (same split as restaurants)
  const mockProductsWithOwner = mockProducts.map((p, i) => {
    const ownerEmail = restaurantOwners[Math.floor(i / 5) % 2];
    const ownerId = userIdMap[ownerEmail] || insertedUsers.find(u => u.email === "vikram@restaurant.com")?._id;
    return { ...p, restaurant: ownerId, user: ownerId };
  });

  const insertedProducts = await Product.insertMany(mockProductsWithOwner);
  console.log("Created " + insertedProducts.length + " menu items");

  // Create orders
  const userIds = mockUsers.filter(u => u.role === "user").map(() => new mongooseMod.Types.ObjectId());
  const riderIds = mockUsers.filter(u => u.role === "delivery_partner").map(() => new mongooseMod.Types.ObjectId());

  if (userIds.length > 0 && riderIds.length > 0) {
    await Order.deleteMany({});
    const orderData = [];
    for (let i = 0; i < 20; i++) {
      const o = randomOrder(mongooseMod);
      o.user = userIds[i % userIds.length];
      o.deliveryPartner = riderIds[i % riderIds.length];
      orderData.push(o);
    }
    const insertedOrders = await Order.insertMany(orderData);
    console.log("Created " + insertedOrders.length + " sample orders\n");
  }

  console.log("--- Mock Login Credentials ---");
  for (const u of insertedUsers) {
    const original = mockUsers.find(m => m.email === u.email);
    console.log("[" + u.role.padEnd(18) + "] " + original.name.padEnd(20) + " <" + u.email + "> -- " + original.password);
  }

  console.log("\nMock data seeding complete!\n");
  process.exit(0);
}

seedMockData();
