import { queryOptions } from "@tanstack/react-query";
import { getSportsFeed } from "./sports.functions";

export const sportsQueryOptions = () => queryOptions({
  queryKey: ["sports", "schedule"], queryFn: () => getSportsFeed(),
  staleTime: 60_000, refetchInterval: 60_000, retry: 1,
});