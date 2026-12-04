# Feature Flagging

During our class discussion of versioning, I was thinking to myself: if I wanted to A/B test two different versions of my code, releasing both at random to the userbase, how would I version each?

Well, it turns out the answer is to not do separate versions, but to put both versions into one update, and use feature flags to change what path each user sees. This is much cleaner, and there is an entire field of software to help developers do this.

I did a little marketing in the past, so A/B testing was a big thing for me. And I've always wondered why people don't do that with programs. And now I have my answer: they do.

I didn't think about the ramifications of course. Now that I've read a little bit about feature flagging, I realize that if the users have versions of the app different enough from each other, they begin to get frustrated. Which is a great point. It also makes keeping help docs and tutorials up to date a nightmare.

But it can be done.

## Tools I looked at

Here are some of the tools I read about that do this:

| Platform | Category | Notes |
| --- | --- | --- |
| [Unleash](https://www.getunleash.io/) ([repo](https://github.com/Unleash/unleash)) | Open source, self-host or cloud | One of the most popular. Gradual rollouts and user targeting. npm: `unleash-client` |
| [GrowthBook](https://www.growthbook.io/) ([repo](https://github.com/growthbook/growthbook)) | Open source, self-host or cloud | Strongest open source option I found for real A/B tests with stats built in. npm: `@growthbook/growthbook` |
| [Flagsmith](https://www.flagsmith.com/) ([repo](https://github.com/Flagsmith/flagsmith)) | Open source, self-host or cloud | Flags plus remote config |
| [Flipt](https://www.flipt.io/) ([repo](https://github.com/flipt-io/flipt)) | Open source / self-host | Lightweight, written in Go, can store flags in Git |
| [GO Feature Flag](https://github.com/thomaspoignant/go-feature-flag) | Open source / self-host | Very simple: flags live in a file in S3 or GitHub, so there's no database |
| [PostHog feature flags](https://posthog.com/feature-flags) ([repo](https://github.com/PostHog/posthog)) | Open source, self-host or cloud | Bundles flags, experiments, and product analytics |
| [OpenFeature](https://openfeature.dev/) ([JS SDK](https://github.com/open-feature/js-sdk)) | Open standard, not a vendor | CNCF vendor-neutral API. Your code calls OpenFeature and you can swap the provider underneath it (Unleash, LaunchDarkly, and so on). npm: `@openfeature/server-sdk` |
| [flagd](https://flagd.dev/) | Open standard / open source | OpenFeature's own flag daemon, driven by a JSON file |
| [LaunchDarkly](https://launchdarkly.com/) | Paid SaaS (free tier) | Industry leader. npm: `@launchdarkly/node-server-sdk` |
| [Statsig](https://www.statsig.com/) | Paid SaaS (big free tier) | Experimentation-focused |
| [Optimizely Feature Experimentation](https://www.optimizely.com/products/feature-experimentation/) | Paid SaaS | The classic A/B testing company. Enterprise-priced |
| [Split](https://www.split.io/) / [Harness Feature Management](https://www.harness.io/products/feature-management-experimentation) | Paid SaaS | Split was acquired by Harness in 2024; same product line, new name |
| [ConfigCat](https://configcat.com/) | Paid SaaS (free tier) | Simple and cheap |
| [DevCycle](https://www.devcycle.com/) | Paid SaaS (free tier) | Built on OpenFeature |
| [AWS AppConfig](https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html) | Cloud built-in, pay per use | AWS's own feature flag / config service |
| [Firebase Remote Config](https://firebase.google.com/docs/remote-config) | Cloud built-in | Go-to choice for mobile apps. Pairs with Firebase A/B Testing on iOS and Android |
| [Azure App Configuration](https://learn.microsoft.com/en-us/azure/azure-app-configuration/concept-feature-management) | Cloud built-in, pay per use | Azure's equivalent |

I'll be focusing on GrowthBook, the platform I dug deeper into.

## GrowthBook

There is an open source platform you can host as the admin of your app (or use their free or paid tier public hosted platform) and it's like a dashboard where you can review how your experiments and A/B tests have done.

Then there is the code that you add to your client repo. You can mark code as experiments or features, and then set up the code that requests the flags from GrowthBook's API (the CDN, not the dashboard itself) and activates those various experiments or features for the user.

Here is what it would look like to set up the client-facing part of a React app like jwt-pizza. One GrowthBook client, wrap the app in the provider, and then attach user attributes once you actually have a logged-in user. The SDK key is public on purpose.

```tsx
import { useEffect } from "react";
import { GrowthBook, GrowthBookProvider } from "@growthbook/growthbook-react";

const gb = new GrowthBook({
  apiHost: "https://cdn.growthbook.io",
  clientKey: "sdk-abc123", // public SDK key, safe in the frontend
  trackingCallback: (experiment, result) => {
    // fires when a user is put in an experiment, so you can log it
    console.log("experiment_viewed", {
      exp: experiment.key,
      variant: result.key,
    });
  },
});

gb.init({ streaming: true }); // streaming: flag changes apply live, no redeploy

export default function App({ user }) {
  useEffect(() => {
    gb.setAttributes({
      id: user?.id,
      email: user?.email,
      isAdmin: user?.isAdmin,
    });
  }, [user]);

  return (
    <GrowthBookProvider growthbook={gb}>
      <Menu />
    </GrowthBookProvider>
  );
}
```

And this is how you would wrap a piece of UI with a flag. In my test repo I changed CTA button text. In jwt-pizza terms, that is the same idea as flipping the checkout label, or swapping the menu layout, without shipping a new build.

```tsx
import { useFeatureIsOn, useFeatureValue } from "@growthbook/growthbook-react";
import Button from "../components/button";

function Menu() {
  const newLayout = useFeatureIsOn("new-menu-layout"); // boolean flag
  const buttonText = useFeatureValue("order-button-text", "Checkout"); // string flag with a default

  return (
    <div className={newLayout ? "grid grid-cols-4" : "flex flex-col"}>
      <Button title={buttonText} submit onPress={() => {}} />
      {/* pizza cards... */}
    </div>
  );
}
```

The nice thing about this particular repo is that you can change what target groups get what flags enabled in real time, so you could start with a "10% of people get the new styles" rule, then move it to 20, or 40, etc. over time.

Something I didn't realize tools like this could track is user frustration. You can add code in your repo to detect things like rapid-fire taps or clicks, or rapid mouse waving, and send those as a custom metric. There is no way to assume any instance of those motions necessarily means user frustration, but if two different versions of your code have a statistical difference in how often those things are reported, you can assume that one is more seamless than the other.

Other things like errors and purchases are also obviously tracked between these flags, so you can see if any of these new feature tweaks have a difference in conversion, etc.

I did put together a test repo to make some CTA buttons whose text changed on a flag to try this out. It was pretty slick. As soon as I have a project with a real user base, this will be a technology I definitely use.

When you prepare your client, the best practices are to ensure that you have a robust default state set up where no flags trigger and the app still works great. This is because the connection to the flag service is a dependency in itself that could fail. So when you use this technology you need to be cautious to remember that the app should still function while the flag reporting and setting software does not. This particular SDK does cache flag state in `localStorage` so a later page load can keep working if the network blips, but the risk still stands. That default `"Checkout"` string in `useFeatureValue` helps cover this. If the flags never load, the old UI is what the user gets.

## Summary

In summary, A/B testing is absolutely something programmers do, and it is something that I will probably do as I continue to make client-facing work. The changes between these versions are more subtle than I thought they would be. If you want to try a drastically different UI, you kinda need to work your way there in super small changes, doing small A/B tests each step of the way. And versioning does not change too much. Most people still just version for the single update, using flags over separate versions so that the git tree stays clean and the statistics can be more granular than your updates.
