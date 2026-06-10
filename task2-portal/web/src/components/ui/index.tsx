/**
 * Shared shadcn/ui-style design system for the whole portal.
 * Both applications (Estimator + Market Analysis) import primitives from here
 * so the look stays cohesive. Re-exported so `@/components/ui` resolves to this
 * barrel (the previous single ui.tsx file was replaced by this folder).
 */
export { Button, buttonVariants, type ButtonProps } from "./button";
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "./card";
export { Badge, badgeVariants, type BadgeProps } from "./badge";
export { Input } from "./input";
export { Label } from "./label";
export {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "./table";
export { Skeleton } from "./skeleton";
export { Alert, type AlertProps } from "./alert";
export { Spinner, StatCard } from "./feedback";
export { Tabs, TabsList, TabsTrigger, TabsContent } from "./tabs";
