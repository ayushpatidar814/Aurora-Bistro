import { MenuItem } from "../models/MenuItem.js";

async function seedMenuIfEmpty() {
  const count = await MenuItem.estimatedDocumentCount();
  if (count > 0) return;

  const items = [
  {
    name: "Paneer Tikka",
    description: "Marinated paneer cubes grilled with spices and yogurt.",
    price: 12.5,
    imageUrl: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d",
    category: "starters",
    isAvailable: true
  },
  {
    name: "Chicken Tandoori",
    description: "Classic tandoori chicken with smoky flavor.",
    price: 15.0,
    imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398",
    category: "starters",
    isAvailable: true
  },
  {
    name: "Hara Bhara Kebab",
    description: "Spinach and peas patties infused with Indian spices.",
    price: 10.0,
    imageUrl: "https://images.unsplash.com/photo-1617196038435-4c6c9a5e87c1",
    category: "starters",
    isAvailable: true
  },
  {
    name: "Masala Papad",
    description: "Crispy papad topped with onion, tomato, and spices.",
    price: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1625944238592-60b5fbc1e2c3",
    category: "starters",
    isAvailable: true
  },
  {
    name: "Veg Spring Rolls",
    description: "Crispy rolls stuffed with spicy vegetables.",
    price: 9.0,
    imageUrl: "https://images.unsplash.com/photo-1604908176921-3a5f8a3d5b5f",
    category: "starters",
    isAvailable: true
  },

  // MAIN COURSE
  {
    name: "Butter Chicken",
    description: "Creamy tomato-based curry with tender chicken pieces.",
    price: 18.99,
    imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398",
    category: "main",
    isAvailable: true
  },
  {
    name: "Paneer Butter Masala",
    description: "Paneer cubes cooked in rich buttery gravy.",
    price: 17.5,
    imageUrl: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a",
    category: "main",
    isAvailable: true
  },
  {
    name: "Dal Makhani",
    description: "Slow-cooked black lentils with butter and cream.",
    price: 14.0,
    imageUrl: "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f",
    category: "main",
    isAvailable: true
  },
  {
    name: "Chole Bhature",
    description: "Spicy chickpeas served with fried bread.",
    price: 13.5,
    imageUrl: "https://images.unsplash.com/photo-1627308595171-d1b5d3c9c0d3",
    category: "main",
    isAvailable: true
  },
  {
    name: "Hyderabadi Biryani",
    description: "Fragrant basmati rice cooked with spices and meat.",
    price: 19.5,
    imageUrl: "https://images.unsplash.com/photo-1604908554027-6cde6b9b0a4c",
    category: "main",
    isAvailable: true
  },
  {
    name: "Veg Biryani",
    description: "Mixed vegetables cooked with aromatic rice.",
    price: 15.0,
    imageUrl: "https://images.unsplash.com/photo-1631515242803-497f4e6e98d2",
    category: "main",
    isAvailable: true
  },
  {
    name: "Rogan Josh",
    description: "Kashmiri-style lamb curry with rich spices.",
    price: 22.0,
    imageUrl: "https://images.unsplash.com/photo-1625944238592-60b5fbc1e2c3",
    category: "main",
    isAvailable: true
  },
  {
    name: "Fish Curry",
    description: "Tangy and spicy fish curry with coconut base.",
    price: 20.0,
    imageUrl: "https://images.unsplash.com/photo-1627308595180-4bfe5e2d8b3f",
    category: "main",
    isAvailable: true
  },
  {
    name: "Palak Paneer",
    description: "Spinach gravy with soft paneer cubes.",
    price: 16.0,
    imageUrl: "https://images.unsplash.com/photo-1605478520420-8c7c6f0b5c7e",
    category: "main",
    isAvailable: true
  },

  // BREADS
  {
    name: "Butter Naan",
    description: "Soft naan brushed with butter.",
    price: 4.0,
    imageUrl: "https://images.unsplash.com/photo-1625944238592-60b5fbc1e2c3",
    category: "breads",
    isAvailable: true
  },
  {
    name: "Garlic Naan",
    description: "Naan topped with garlic and herbs.",
    price: 4.5,
    imageUrl: "https://images.unsplash.com/photo-1617196038435-4c6c9a5e87c1",
    category: "breads",
    isAvailable: true
  },
  {
    name: "Tandoori Roti",
    description: "Whole wheat bread cooked in tandoor.",
    price: 3.0,
    imageUrl: "https://images.unsplash.com/photo-1625944238592-60b5fbc1e2c3",
    category: "breads",
    isAvailable: true
  },

  // STREET FOOD
  {
    name: "Pani Puri",
    description: "Crispy puris filled with spicy tangy water.",
    price: 6.0,
    imageUrl: "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f",
    category: "street",
    isAvailable: true
  },
  {
    name: "Pav Bhaji",
    description: "Spicy mashed vegetables served with buttered buns.",
    price: 8.5,
    imageUrl: "https://images.unsplash.com/photo-1627308595180-4bfe5e2d8b3f",
    category: "street",
    isAvailable: true
  },
  {
    name: "Vada Pav",
    description: "Mumbai-style burger with spicy potato filling.",
    price: 5.0,
    imageUrl: "https://images.unsplash.com/photo-1625944238592-60b5fbc1e2c3",
    category: "street",
    isAvailable: true
  },

  // DESSERTS
  {
    name: "Gulab Jamun",
    description: "Soft fried balls soaked in sugar syrup.",
    price: 6.5,
    imageUrl: "https://images.unsplash.com/photo-1617196038435-4c6c9a5e87c1",
    category: "desserts",
    isAvailable: true
  },
  {
    name: "Rasmalai",
    description: "Soft paneer dumplings in sweet milk.",
    price: 7.5,
    imageUrl: "https://images.unsplash.com/photo-1604908176921-3a5f8a3d5b5f",
    category: "desserts",
    isAvailable: true
  },
  {
    name: "Kaju Katli",
    description: "Cashew-based sweet with silver leaf.",
    price: 9.0,
    imageUrl: "https://images.unsplash.com/photo-1605478520420-8c7c6f0b5c7e",
    category: "desserts",
    isAvailable: true
  },

  // BEVERAGES
  {
    name: "Masala Chai",
    description: "Traditional Indian spiced tea.",
    price: 3.0,
    imageUrl: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d",
    category: "beverages",
    isAvailable: true
  },
  {
    name: "Mango Lassi",
    description: "Refreshing yogurt drink with mango pulp.",
    price: 5.5,
    imageUrl: "https://images.unsplash.com/photo-1627308595171-d1b5d3c9c0d3",
    category: "beverages",
    isAvailable: true
  }
];

  await MenuItem.insertMany(items);
}

export { seedMenuIfEmpty };

