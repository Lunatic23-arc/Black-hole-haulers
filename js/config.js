// Edit this file to change contact details and prices. Nothing else needs to change.
window.BHH = {
  // Leave phone or email empty ("") and the site hides them.
  phone: "(805) 790-5819",            // e.g. "(805) 555-0100"
  email: "nicolasluna12341@gmail.com",            // e.g. "hello@yourdomain.com"
  // Formspree endpoint, e.g. "https://formspree.io/f/abcdwxyz".
  // While empty, the form has customers text or email you their finished request.
  formEndpoint: "",

  maxPhotos: 5,
  // Your own job photos. Put the files in the photos folder and list them here;
  // the "Recent jobs" section appears once there is at least one.
  // Example: { file: "garage-oxnard.jpg", caption: "Garage cleanout in Oxnard" }
  jobPhotos: [],
  truckCubicFeet: 764,  // 15' U-Haul box

  // maxCuFt = the largest load that fits this price.
  sizes: [
    { id: "min",  name: "Single item",  like: "One couch, fridge or mattress set", price: 99,  maxCuFt: 55 },
    { id: "1-8",  name: "1/8 truck",    like: "About a pickup bed",                price: 159, maxCuFt: 96 },
    { id: "1-4",  name: "1/4 truck",    like: "A garage corner or one room",       price: 249, maxCuFt: 191 },
    { id: "1-2",  name: "1/2 truck",    like: "Half a garage or small apartment",  price: 399, maxCuFt: 382 },
    { id: "3-4",  name: "3/4 truck",    like: "Most of a garage",                  price: 529, maxCuFt: 573 },
    { id: "full", name: "Full truck",   like: "A full garage or estate cleanout",  price: 649, maxCuFt: 764 }
  ],
  stairsFee: 30,

  // cuFt = rough space in the truck. fee = extra disposal charge per item.
  items: [
    { id: "couch",     group: "Furniture",  name: "Couch",                 cuFt: 50 },
    { id: "loveseat",  group: "Furniture",  name: "Loveseat",              cuFt: 35 },
    { id: "sectional", group: "Furniture",  name: "Sectional",             cuFt: 90 },
    { id: "chair",     group: "Furniture",  name: "Armchair or recliner",  cuFt: 25 },
    { id: "mattress",  group: "Furniture",  name: "Mattress",              cuFt: 28, fee: 25 },
    { id: "boxspring", group: "Furniture",  name: "Box spring",            cuFt: 25, fee: 25 },
    { id: "bedframe",  group: "Furniture",  name: "Bed frame",             cuFt: 15 },
    { id: "dresser",   group: "Furniture",  name: "Dresser or desk",       cuFt: 28 },
    { id: "table",     group: "Furniture",  name: "Table and chairs",      cuFt: 45 },
    { id: "fridge",    group: "Appliances", name: "Fridge or freezer",     cuFt: 48, fee: 40 },
    { id: "ac",        group: "Appliances", name: "Air conditioner",       cuFt: 8,  fee: 40 },
    { id: "washer",    group: "Appliances", name: "Washer",                cuFt: 20 },
    { id: "dryer",     group: "Appliances", name: "Dryer",                 cuFt: 20 },
    { id: "stove",     group: "Appliances", name: "Stove",                 cuFt: 20 },
    { id: "dishwasher",group: "Appliances", name: "Dishwasher",            cuFt: 15 },
    { id: "tv",        group: "Appliances", name: "TV",                    cuFt: 8 },
    { id: "bags",      group: "Garage and yard", name: "Bag or box of junk",     cuFt: 5 },
    { id: "tire",      group: "Garage and yard", name: "Tire",                   cuFt: 4, fee: 15 },
    { id: "treadmill", group: "Garage and yard", name: "Exercise machine",       cuFt: 35 },
    { id: "bbq",       group: "Garage and yard", name: "BBQ grill",              cuFt: 20 },
    { id: "bike",      group: "Garage and yard", name: "Bike",                   cuFt: 12 },
    { id: "patio",     group: "Garage and yard", name: "Patio set",              cuFt: 50 },
    { id: "branches",  group: "Garage and yard", name: "Pile of branches",       cuFt: 60 },
    { id: "shelving",  group: "Garage and yard", name: "Shelving unit",          cuFt: 18 }
  ],

  // These always need a look before a price.
  onsite: [
    { id: "heavy",  name: "Dirt, concrete or roofing" },
    { id: "hottub", name: "Hot tub" },
    { id: "piano",  name: "Piano" },
    { id: "shed",   name: "Shed teardown" }
  ],

  cities: ["Camarillo","Oxnard","Ventura","Port Hueneme","Thousand Oaks","Newbury Park","Simi Valley","Moorpark","Santa Paula","Fillmore","Ojai","Somewhere else in Ventura County"]
};
