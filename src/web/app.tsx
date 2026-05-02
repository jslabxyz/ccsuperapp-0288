import { useState } from "react";
import { Route, Switch, Redirect } from "wouter";
import { ThemeProvider } from "./lib/theme";
import { Sidebar } from "./components/Sidebar";
import { BrandModule } from "./modules/BrandModule";
import { UberEatsModule } from "./modules/UberEatsModule";
import { ReviewsModule } from "./modules/ReviewsModule";
import { StoresModule } from "./modules/StoresModule";
import { PromosModule } from "./modules/PromosModule";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";

function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-bg)]">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className="flex-1 overflow-y-auto min-w-0">
        <Switch>
          <Route path="/" component={() => <Redirect to="/brand" />} />
          <Route path="/brand" component={BrandModule} />
          <Route path="/uber-eats" component={UberEatsModule} />
          <Route path="/reviews" component={ReviewsModule} />
          <Route path="/stores" component={StoresModule} />
          <Route path="/promos" component={PromosModule} />
          <Route component={() => <Redirect to="/brand" />} />
        </Switch>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Layout />
      {import.meta.env.DEV && <AgentFeedback />}
      <RunableBadge />
    </ThemeProvider>
  );
}

export default App;
