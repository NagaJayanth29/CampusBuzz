"use client";

import { Search } from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface EventFilterState {
  search: string;
  category: string;
  availability: string;
}

interface EventFiltersProps {
  value: EventFilterState;
  onChange: (value: EventFilterState) => void;
}

export function EventFilters({ value, onChange }: EventFiltersProps) {
  return (
    <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search events, venues, topics..."
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
        />
      </div>
      <Select
        value={value.category}
        onValueChange={(category) => onChange({ ...value, category })}
      >
        <SelectTrigger>
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All categories</SelectItem>
          {EVENT_CATEGORIES.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={value.availability}
        onValueChange={(availability) => onChange({ ...value, availability })}
      >
        <SelectTrigger>
          <SelectValue placeholder="Availability" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All seats</SelectItem>
          <SelectItem value="available">Available</SelectItem>
          <SelectItem value="full">Full</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
