const FEATURES = [
  {
    number: "01 /",
    icon: "↗",
    title: "Short & sweet",
    description: "Make long URLs neat, memorable and easy to share.",
  },
  {
    number: "02 /",
    icon: "◎",
    title: "Know your reach",
    description: "See how many times your shortened links have been clicked.",
  },
  {
    number: "03 /",
    icon: "⌁",
    title: "All in one place",
    description: "Keep all your shortened links organised in one place.",
  },
] as const;

export default function Features() {
  return (
    <section className="features" id="features">
      {FEATURES.map((feature) => (
        <div className="feature" key={feature.number}>
          <span>{feature.number}</span>
          <div className="feature-icon">{feature.icon}</div>
          <h3>{feature.title}</h3>
          <p>{feature.description}</p>
        </div>
      ))}
    </section>
  );
}
