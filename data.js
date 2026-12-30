const PLACES = {
  base: { name: "Our stay, Sunset Strip", ll: [-38.4960, 145.2684] },
  winery: { name: "Phillip Island Winery", ll: [-38.5009, 145.1987] },
  cowes: { name: "Cowes main street", ll: [-38.4499, 145.2391] },
  jetty: { name: "Cowes Jetty", ll: [-38.4466, 145.2398] },
  nobbies: { name: "The Nobbies boardwalks", ll: [-38.5175, 145.1181] },
  penguins: { name: "Penguin Parade", ll: [-38.5090, 145.1488] },
  churchill: { name: "Churchill Island Heritage Farm", ll: [-38.4997, 145.3381] },
  purplehen: { name: "Purple Hen Winery", ll: [-38.4932, 145.2931] },
  caves: { name: "Forrest Caves", ll: [-38.5207, 145.3105] },
  smiths: { name: "Smiths Beach", ll: [-38.5040, 145.2560] },
  pyramid: { name: "Pyramid Rock lookout", ll: [-38.5256, 145.2215] },
  /* drive = where to park, when it differs from the pin */
  pinnacles: { name: "The Pinnacles, Cape Woolamai", ll: [-38.5590, 145.3436], drive: [-38.5434, 145.3398] },
  quarry: { name: "Old Granite Quarry", ll: [-38.5507, 145.3573], drive: [-38.5434, 145.3398] },
  beacon: { name: "Cape Woolamai Beacon", ll: [-38.5648, 145.3571], drive: [-38.5434, 145.3398] },
  georgebass: { name: "George Bass Coastal Walk, San Remo end", ll: [-38.5360, 145.4070] },
  redrocks: { name: "Red Rocks Golf", ll: [-38.4578, 145.1976] },
  circuit: { name: "Phillip Island Grand Prix Circuit", ll: [-38.5041, 145.2346] },
  choc: { name: "Phillip Island Chocolate Factory", ll: [-38.5150, 145.3450] },
  wildlife: { name: "Phillip Island Wildlife Park", ll: [-38.4720, 145.2355] },
  pelicans: { name: "San Remo pelican feeding", ll: [-38.5206, 145.3689] }
};

const BOOK = "https://bookings.penguins.org.au/BookingCat/Availability/?ParentCategory=WAF-WEBSITE";

const DAYS = [
  { id: "fri", date: "2027-01-01", short: "Fri 1", name: "Friday", title: "Drive down, then penguins at dusk",
    sunset: "20:46",
    tides: [["00:19", .55], ["06:29", 2.41], ["12:59", .26], ["19:18", 2.14], ["25:06", .74]],
    weather: { hi: 19, lo: 14, rain: 20, gust: 27, code: 1 } },
  { id: "sat", date: "2027-01-02", short: "Sat 2", name: "Saturday", title: "Market, Highland cows and the Pinnacles",
    sunset: "20:46",
    tides: [["01:06", .74], ["07:09", 2.28], ["13:44", .30], ["20:12", 2.06], ["25:55", .91]],
    weather: { hi: 20, lo: 14, rain: 10, gust: 32, code: 1 } },
  { id: "sun", date: "2027-01-03", short: "Sun 3", name: "Sunday", title: "Seals, sea caves and home",
    sunset: "20:46",
    tides: [["01:55", .91], ["07:49", 2.15], ["14:30", .37], ["21:08", 1.99]],
    weather: { hi: 20, lo: 14, rain: 10, gust: 29, code: 1 } }
];

/* status: booked | tobook | (none) */
const STOPS = [
  { id: "leave", day: "fri", time: "11:45", name: "Leave Melbourne", note: "Eat an early lunch first. The drive is about 1 hour 50, with a little extra for holiday traffic." },
  { id: "checkin", day: "fri", time: "14:00", place: "base", name: "Arrive and check in", status: "booked", note: "Go straight to the house. You have about 2.5 hours free before dinner. Smiths Beach is a 5 minute drive." },
  { id: "dinner1", day: "fri", time: "17:00", place: "cowes", name: "Early dinner in Cowes", status: "tobook", note: "Grenache Wine Bar is one option. Take your warm jackets with you." },
  { id: "nobbies", day: "fri", time: "18:30", place: "nobbies", name: "Walk the Nobbies boardwalks", note: "Free clifftop views near the parade. The toilets here are closed." },
  { id: "penguins", day: "fri", time: "20:00", place: "penguins", name: "Penguin Parade", status: "booked", note: "Be there by 7:30 pm. The penguins come ashore from about sunset. No photos once it starts." },

  { id: "market", day: "sat", time: "09:30", place: "churchill", name: "Churchill Island farmers market", note: "On from 8 am. Have breakfast and pick up something for the barbecue." },
  { id: "dogs", day: "sat", time: "10:45", place: "churchill", name: "Working dogs and whip cracking", note: "Dogs at 10:45, whips at 11. Then an early lunch at the farm." },
  { id: "cows", day: "sat", time: "13:00", place: "churchill", name: "Highland Cattle Experience", status: "booked", note: "Arrive by 12:45 pm. A wagon ride, then meet and feed the cows. It may not run in wet weather." },
  { id: "pinnacles", day: "sat", time: "14:45", place: "pinnacles", name: "Pinnacles Walk, Cape Woolamai", note: "4.5 km return, up to 2 hours. Park at the surf club, walk left along the beach, then follow the green markers. Stay on the track and take water." },
  { id: "dinner2", day: "sat", time: "18:45", place: "jetty", name: "Dinner in Cowes, then sunset", status: "tobook", note: "Sunset is at 8:46 pm. The jetty is a good spot for it." },

  { id: "checkout", day: "sun", time: "10:00", place: "base", name: "Check out", status: "booked", note: "Checkout closes at 11 am. Leave by 10:15 to make the boat, with the car packed." },
  { id: "seals", day: "sun", time: "11:00", place: "jetty", name: "Seal cruise", status: "tobook", link: "https://penguins.org.au/attractions/seal-cruise/", note: "Two hours. Board at 10:45 am. If it's full, there's usually a 2 pm boat." },
  { id: "lunch3", day: "sun", time: "13:15", place: "cowes", name: "Lunch in Cowes", note: "Something easy near the jetty." },
  { id: "caves", day: "sun", time: "14:30", place: "caves", name: "Forrest Caves", note: "Timed for low tide at 2:30 pm. There are stairs and a beach walk, so allow an hour." },
  { id: "home", day: "sun", time: "16:00", name: "Drive home", note: "Expect a queue at the bridge." }
];

/* Not shown on the page. Kept so plans that already include one of these still work. */
const IDEAS = [
  { id: "i-smiths", kind: "Coast", place: "smiths", day: "fri", time: "14:45", name: "Swim at Smiths Beach", cost: "Free", note: "The closest beach to the house. It's a surf beach, so swim between the flags." },
  { id: "i-golf", kind: "Active", place: "redrocks", day: "fri", time: "14:45", name: "Par-3 golf at Red Rocks", cost: "Paid", note: "Call (03) 5919 0019 about club hire and holiday hours." },
  { id: "i-pelicans", kind: "Wildlife", place: "pelicans", day: "sun", time: "12:00", name: "Pelican feeding at San Remo", cost: "Free", note: "Every day at midday, right by the bridge. It clashes with the 11 am seal cruise, so pick one." },
  { id: "i-roos", kind: "Wildlife", place: "wildlife", day: "sat", time: "15:00", name: "Hand-feed kangaroos", cost: "Paid", note: "At Phillip Island Wildlife Park near Cowes. Could replace the Pinnacles walk." },
  { id: "i-encore", kind: "Wildlife", place: "penguins", day: "sat", time: "21:45", name: "Penguin Encore", cost: "$34", link: BOOK, note: "A late session as the penguins settle into their burrows. Change the time to match your ticket." },
  { id: "i-bandicoot", kind: "Wildlife", place: "churchill", day: "sat", time: "20:45", name: "Bandicoot spotlight walk", cost: "$80", link: BOOK, note: "Starts at sunset, on selected nights only. Check it's running before you plan around it." },
  { id: "i-pyramid", kind: "Coast", place: "pyramid", day: "fri", time: "15:45", name: "Pyramid Rock lookout", cost: "Free", note: "A short walk to a big view. Part of the road is gravel." },
  { id: "i-quarry", kind: "Hikes", place: "quarry", day: "sat", time: "14:45", name: "Old Granite Quarry Walk", cost: "Free", note: "6 km return, 2 to 3 hours. Blue markers from the surf club to old quarry remains. Swap it for the Pinnacles." },
  { id: "i-beacon", kind: "Hikes", place: "beacon", day: "sat", time: "14:45", name: "Cape Woolamai Beacon Walk", cost: "Free", note: "6.6 km return, 2.5 to 3.5 hours. Black markers to the island's highest point. Swap it for the Pinnacles and move dinner to 7:15 pm." },
  { id: "i-bass", kind: "Hikes", place: "georgebass", day: "sun", time: "15:45", name: "George Bass Coastal Walk", cost: "Free", note: "7 km one way along the clifftops, just over the bridge. Walk out for 30 to 45 minutes and turn back." },
  { id: "i-karts", kind: "Active", place: "circuit", day: "fri", time: "15:00", name: "Go-karts at the Grand Prix Circuit", cost: "Paid", note: "A scale version of the real track, with ocean views. Closed-toe shoes are safest." },
  { id: "i-winery", kind: "Food", place: "winery", day: "fri", time: "14:45", name: "Phillip Island Winery", cost: "Paid", note: "Open until 5 pm. It's a public holiday on Friday, so check kitchen hours and any surcharge." },
  { id: "i-hen", kind: "Food", place: "purplehen", day: "sat", time: "15:00", name: "Purple Hen Winery", cost: "Paid", note: "A tasting with a view. Closes at 5 pm on Saturday, so it would replace the walk. Agree on a driver first." },
  { id: "i-choc", kind: "Food", place: "choc", day: "sun", time: "15:45", name: "Chocolate Factory", cost: "Paid tour", note: "On the way to the bridge. The shop alone is a quick stop." },
  { id: "i-bbq", kind: "Food", place: "base", day: "sat", time: "18:45", name: "Barbecue on the deck", cost: "Groceries", note: "Swap it for dinner out. Get supplies at the farmers market." },
  { id: "i-music", kind: "Food", place: "cowes", day: "sun", time: "13:00", name: "Live on the Lawn, Cowes", cost: "Free", link: "https://www.visitbasscoast.com.au/events/listings", note: "The Smiley Doherty Duo play at Berninneit on Sunday. Check the start time." }
];

const PACK = [
  { group: "Penguin night", items: ["Windproof jacket", "Jumper or fleece", "Beanie and warm socks", "Blanket or something to sit on", "Tickets saved on your phone"] },
  { group: "Farm, walks and caves", items: ["Closed shoes that can get dirty", "Shoes that can get wet", "Hat and sunglasses", "Sunscreen", "Water bottles", "Insect repellent", "Small day bag"] },
  { group: "Beach and boat", items: ["Swimmers", "Beach towels", "Change of clothes", "Seasickness tablets", "Binoculars"] },
  { group: "The house", items: ["Barbecue and breakfast food", "Cooler bag for the market", "Phone chargers", "Toiletries", "Pyjamas"] },
  { group: "Don't leave without", items: ["Booking confirmations", "Bank card (the parks are cashless)", "Driver licence", "Any medication", "Full tank of fuel"] }
];
