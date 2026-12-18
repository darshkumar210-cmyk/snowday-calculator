export type FaqItem = {
  question: string;
  answer: string;
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How accurate is the snow day calculator?",
    answer:
      "It turns a live forecast into a calibrated probability, not a guarantee. The estimate is most reliable within 48 hours of the school day, when snow totals and timing are clearer. Every day gets a High, Medium, or Low confidence label so you know how much weight to give the number.",
  },
  {
    question: "How does the snow day calculator work?",
    answer:
      "We pull hourly snow, feels-like temperature, wind gusts, and precipitation data for your location from Open-Meteo. The model then weighs snow from the evening before through the morning commute, plus wind, cold, ice, and your school profile. The result is a clear chance of a snow day, with the factors behind it.",
  },
  {
    question: "What time do schools usually announce a snow day?",
    answer:
      "Most districts announce closures between 8 p.m. and 10 p.m. the night before, or between 5 a.m. and 6 a.m. the morning of. Fast-moving storms can push the call later. A two-hour delay is often announced first, followed by a full closure if conditions get worse.",
  },
  {
    question: "How much snow does it take to cancel school?",
    answer:
      "There is no universal number. A few inches that fall during the morning commute can close schools, especially in rural areas or places that rarely see snow. Six inches or more overnight makes a snow day likely for many districts. Ice and extreme wind chills can close schools with little or no snow.",
  },
  {
    question: "Can you get a snow day with no snow?",
    answer:
      "Yes. Freezing rain, icy side roads, extreme wind chills, power outages, and unsafe bus stops can all cancel school or cause a delay. The model counts ice risk and feels-like temperatures below zero, not just snowfall totals.",
  },
  {
    question: "Do rural schools close more often than urban schools?",
    answer:
      "Rural districts often close more readily. Longer bus routes, gravel roads, fewer plows, and open wind exposure make travel riskier. Urban districts usually have more plows and salt trucks, plus more students who can walk, so they tend to stay open for smaller storms. Suburban districts sit in between.",
  },
  {
    question: "Do private schools close more often than public schools?",
    answer:
      "Private schools set their own calendars. Some follow the local public district, while others close sooner or stay open later. Boarding schools rarely close because most students already live on campus. The model applies a small adjustment for public, private, and boarding school types.",
  },
  {
    question: "Does the snow day calculator save my location?",
    answer:
      "Snowday keeps your last place, school profile, and unit choice in your browser so your next visit is ready. There is no account and no tracking. Clear your browser data to remove saved settings. A link you copy also carries the place, date, and school profile you chose to share.",
  },
  {
    question: "Is Snowday an official school closing notice?",
    answer:
      "No. Snowday is an independent planning tool and is not affiliated with any school or district. Use the forecast as a heads-up, then confirm every closure with your school's official website, app, or alert system.",
  },
];
