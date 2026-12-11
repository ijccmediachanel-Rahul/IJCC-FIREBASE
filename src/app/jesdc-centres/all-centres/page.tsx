"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  Search,
  CheckCircle2,
  Calendar,
  Send,
  ShieldCheck,
  Check,
  ChevronUp,
  ChevronDown,
  Compass,
  ArrowLeft,
  Building2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/use-translation";
import { useAutoTranslate } from "@/hooks/use-auto-translate";
import { client } from "@/sanity/lib/client";
import { JESDC_PAGE_QUERY, JESDC_CENTRES_QUERY } from "@/sanity/lib/queries";
import { useToast } from "@/hooks/use-toast";
import {
  RegionKey,
  REGION_OPTIONS,
  inferCentreRegion,
  normalizeCentresList,
  JESDC_ENROLMENT_PROGRAMS,
  matchProgramValue,
} from "@/lib/jesdc-data";

function AllCentresContent() {
  const { language } = useTranslation();
  const { tr, translateBatch } = useAutoTranslate();
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const [cmsPageData, setCmsPageData] = useState<any>(null);
  const [cmsCentres, setCmsCentres] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<RegionKey>("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [showAllCentres, setShowAllCentres] = useState(false);

  // Sync initial region from URL ?region=north|east|west|south
  useEffect(() => {
    const paramRegion = (searchParams.get("region") || "").toLowerCase().trim() as RegionKey;
    if (
      paramRegion === "all" ||
      paramRegion === "north" ||
      paramRegion === "east" ||
      paramRegion === "west" ||
      paramRegion === "south"
    ) {
      setSelectedRegion(paramRegion);
      setSelectedCity("all");
      setShowAllCentres(false);
    }
  }, [searchParams]);

  // Enquiry Modal states
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const [selectedCentreForEnquiry, setSelectedCentreForEnquiry] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    centre: "Nearest Available Centre",
    program: JESDC_ENROLMENT_PROGRAMS[0].value,
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pageData, centresData] = await Promise.all([
          client.fetch(JESDC_PAGE_QUERY, {}, { cache: 'no-store' }),
          client.fetch(JESDC_CENTRES_QUERY, {}, { cache: 'no-store' }),
        ]);
        if (pageData) setCmsPageData(pageData);
        if (Array.isArray(centresData)) {
          setCmsCentres(centresData);
        }
      } catch (err) {
        console.warn("Notice: Loading baseline JESDC data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const centresList = useMemo(() => normalizeCentresList(cmsCentres), [cmsCentres]);

  useEffect(() => {
    if (language !== "ja" || centresList.length === 0) return;
    const texts: string[] = [];
    centresList.forEach((c: any) => {
      if (c.name) texts.push(c.name);
      if (c.cityName) texts.push(c.cityName);
      if (c.stateName) texts.push(c.stateName);
      if (c.address) texts.push(c.address);
      if (c.coordinatorName) texts.push(c.coordinatorName);
      if (c.timings) texts.push(c.timings);
      if (c.upcomingBatchDate) texts.push(c.upcomingBatchDate);
      if (c.availableSeats) texts.push(c.availableSeats);
      if (Array.isArray(c.programsAvailable)) c.programsAvailable.forEach((p: string) => texts.push(p));
      if (Array.isArray(c.facilities)) c.facilities.forEach((f: string) => texts.push(f));
    });
    if (texts.length > 0) translateBatch(texts);
  }, [language, centresList, translateBatch]);

  const regionCounts = useMemo(() => {
    const counts: Record<RegionKey, number> = {
      all: centresList.length,
      north: 0,
      east: 0,
      west: 0,
      south: 0,
    };
    centresList.forEach((c: any) => {
      const r = (c.region || inferCentreRegion(undefined, c.stateName, c.cityName)) as Exclude<
        RegionKey,
        "all"
      >;
      counts[r] = (counts[r] || 0) + 1;
    });
    return counts;
  }, [centresList]);

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    centresList.forEach((c: any) => {
      const r = c.region || inferCentreRegion(undefined, c.stateName, c.cityName);
      if (selectedRegion === "all" || r === selectedRegion) {
        if (c.cityName) set.add(c.cityName.trim());
      }
    });
    return Array.from(set);
  }, [centresList, selectedRegion]);

  const filteredCentres = useMemo(() => {
    return centresList.filter((centre: any) => {
      const r = centre.region || inferCentreRegion(undefined, centre.stateName, centre.cityName);
      const matchesRegion = selectedRegion === "all" || r === selectedRegion;

      const matchesCity =
        selectedCity === "all" ||
        centre.cityName?.toLowerCase() === selectedCity.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        centre.name?.toLowerCase().includes(q) ||
        centre.cityName?.toLowerCase().includes(q) ||
        centre.stateName?.toLowerCase().includes(q) ||
        centre.address?.toLowerCase().includes(q) ||
        centre.coordinatorName?.toLowerCase().includes(q);

      return matchesRegion && matchesCity && matchesSearch;
    });
  }, [centresList, selectedRegion, selectedCity, searchQuery]);

  const INITIAL_VISIBLE_CENTRES = 6;
  const visibleCentres = useMemo(() => {
    if (showAllCentres || filteredCentres.length <= INITIAL_VISIBLE_CENTRES) {
      return filteredCentres;
    }
    return filteredCentres.slice(0, INITIAL_VISIBLE_CENTRES);
  }, [filteredCentres, showAllCentres]);

  const handleOpenEnquiry = (centre?: any, defaultProgram?: string) => {
    if (centre) {
      setSelectedCentreForEnquiry(centre);
      setFormData((prev) => ({
        ...prev,
        centre: centre.name,
        program: defaultProgram ? matchProgramValue(defaultProgram) : prev.program,
      }));
    } else {
      setSelectedCentreForEnquiry(null);
      setFormData((prev) => ({
        ...prev,
        centre: centresList[0]?.name || "Nearest Available Centre",
        program: defaultProgram ? matchProgramValue(defaultProgram) : prev.program,
      }));
    }
    setIsEnquiryModalOpen(true);
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email) {
      toast({
        variant: "destructive",
        title: "Missing Details",
        description: "Please enter your name, phone number, and email address.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/jesdc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "student_enquiry",
          ...formData,
        }),
      });
      if (!res.ok) throw new Error("Submission failed");

      toast({
        title: "Enquiry Submitted Successfully",
        description: `Thank you ${formData.name}. The coordinator for ${formData.centre} will contact you shortly.`,
      });
      setIsEnquiryModalOpen(false);
      setFormData({
        name: "",
        phone: "",
        email: "",
        centre: "Nearest Available Centre",
        program: JESDC_ENROLMENT_PROGRAMS[0].value,
        message: "",
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Submission Error",
        description: "Could not send enquiry. Please call our helpline directly.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Compact Top Banner */}
      <section className="bg-secondary/40 border-b py-10 sm:py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <Link
              href="/jesdc-centres"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              {language === "ja" ? "JESDC概要へ戻る" : "Back to JESDC Overview"}
            </Link>
          </div>
          <div className="text-center max-w-3xl mx-auto space-y-2.5 sm:space-y-3">
            <div className="text-xs uppercase tracking-widest text-accent font-bold">
              {language === "ja" ? "全国トレーニング拠点" : "ACCREDITED PAN-INDIA NETWORK"}
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-headline font-bold uppercase tracking-tight text-foreground">
              {language === "ja" ? "全国のJESDCセンター" : "All JESDC Centres"}
            </h1>
            <p className="text-xs sm:text-base text-muted-foreground italic px-2">
              {language === "ja"
                ? "各センターでは同一基準の高品質な日本語教育、AV教室、図書室、進学・就職指導を提供しています。"
                : "Locate an accredited centre near you with modern audio-visual classrooms, libraries, and guidance desks."}
            </p>
            <div className="w-16 h-1 bg-accent mx-auto mt-2 rounded-full" />
          </div>
        </div>
      </section>

      {/* Main Directory Section */}
      <section className="py-10 sm:py-14 container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search & Filter Toolbar */}
        <div className="max-w-4xl mx-auto mb-8 sm:mb-12 space-y-4">
          {/* Search Input */}
          <div className="relative max-w-3xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder={
                language === "ja"
                  ? "都市名、州名、センター名、住所で検索..."
                  : "Search by city, state, centre name, or address..."
              }
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAllCentres(false);
              }}
              className="pl-11 pr-10 h-11 sm:h-12 bg-card rounded-full border text-xs sm:text-sm shadow-xs focus-visible:ring-2 focus-visible:ring-primary/20"
            />
            {searchQuery && (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground font-semibold px-2 py-1 rounded-full hover:bg-muted transition-colors cursor-pointer"
                title="Clear"
              >
                ✕
              </button>
            )}
          </div>

          {/* Region Filter Segmented Bar */}
          <div suppressHydrationWarning className="flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-1 sm:gap-1.5 bg-card border border-border/80 shadow-xs rounded-2xl sm:rounded-full p-1.5">
              {REGION_OPTIONS.map((reg) => {
                const count = regionCounts[reg.key];
                const isActive = selectedRegion === reg.key;
                return (
                  <button
                    key={reg.key}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => {
                      setSelectedRegion(reg.key);
                      setSelectedCity("all");
                      setShowAllCentres(false);
                    }}
                    className={cn(
                      "px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                    )}
                  >
                    {reg.key === "all" && <Compass className="h-3.5 w-3.5 shrink-0" />}
                    <span>{language === "ja" ? reg.labelJa : reg.label}</span>
                    <span
                      className={cn(
                        "text-[10px] sm:text-[11px] px-1.5 py-0.5 rounded-full font-bold",
                        isActive ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* City Filter Pills (scoped to active region) */}
          {availableCities.length > 0 && (
            <div suppressHydrationWarning className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setSelectedCity("all");
                  setShowAllCentres(false);
                }}
                className={cn(
                  "px-3.5 py-1.5 sm:px-4 sm:py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer",
                  selectedCity === "all"
                    ? "bg-accent text-accent-foreground shadow-xs"
                    : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {language === "ja" ? "全都市" : "All Cities"} ({regionCounts[selectedRegion]})
              </button>
              {availableCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  suppressHydrationWarning
                  onClick={() => {
                    setSelectedCity(city);
                    setShowAllCentres(false);
                  }}
                  className={cn(
                    "px-3.5 py-1.5 sm:px-4 sm:py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer",
                    selectedCity.toLowerCase() === city.toLowerCase()
                      ? "bg-accent text-accent-foreground shadow-xs"
                      : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {city}
                </button>
              ))}
            </div>
          )}

          {(searchQuery || selectedRegion !== "all" || selectedCity !== "all") && (
            <div suppressHydrationWarning className="text-center pt-1">
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setSelectedRegion("all");
                  setSelectedCity("all");
                  setSearchQuery("");
                  setShowAllCentres(false);
                }}
                className="text-xs text-primary hover:underline font-semibold cursor-pointer px-4 py-1.5 rounded-full bg-muted/60 hover:bg-muted transition-colors"
              >
                {language === "ja" ? "フィルターをクリア" : "Reset Filters"}
              </button>
            </div>
          )}
        </div>

        {/* Centres Grid */}
        {loading && centresList.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-lg bg-muted/40 animate-pulse border" />
            ))}
          </div>
        ) : visibleCentres.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {visibleCentres.map((centre: any) => (
                <Card
                  key={centre._id}
                  className="h-full bg-card border border-border shadow-xs hover:shadow-md transition-shadow rounded-lg flex flex-col justify-between overflow-hidden group"
                >
                  <CardHeader className="p-5 sm:p-6 pb-2 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold px-3 py-1">
                        <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span>{tr(centre.cityName) || "India"}</span>
                      </span>
                      {centre.stateName && (
                        <span className="text-[11px] font-mono font-medium text-muted-foreground uppercase">
                          {tr(centre.stateName)}
                        </span>
                      )}
                    </div>
                    <CardTitle className="text-lg sm:text-xl font-bold font-headline leading-tight group-hover:text-primary transition-colors pt-1 min-h-[52px] flex items-center">
                      {tr(centre.name)}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="p-5 sm:p-6 pt-3 flex-grow space-y-4">
                    <div className="space-y-2.5 text-xs sm:text-sm text-muted-foreground">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span className="leading-relaxed line-clamp-2">{tr(centre.address)}</span>
                      </div>

                      {centre.coordinatorName && (
                        <div className="flex items-center gap-2.5">
                          <ShieldCheck className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="font-medium text-foreground">{tr(centre.coordinatorName)}</span>
                        </div>
                      )}

                      {centre.phone && (
                        <div className="flex items-center gap-2.5">
                          <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                          <a href={`tel:${centre.phone}`} className="hover:text-primary transition-colors font-medium">
                            {centre.phone}
                          </a>
                        </div>
                      )}

                      {centre.email && (
                        <div className="flex items-center gap-2.5">
                          <Mail className="h-4 w-4 text-primary shrink-0" />
                          <a href={`mailto:${centre.email}`} className="hover:text-primary transition-colors truncate">
                            {centre.email}
                          </a>
                        </div>
                      )}

                      {centre.timings && (
                        <div className="flex items-center gap-2.5">
                          <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span>{tr(centre.timings)}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-border/60 space-y-2">
                      <div className="text-[11px] uppercase tracking-wider font-bold text-muted-foreground">
                        {language === "ja" ? "開講プログラム" : "Programs Available"}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {centre.programsAvailable?.slice(0, 3).map((prog: string, pIdx: number) => (
                          <Badge key={pIdx} variant="outline" className="text-[11px] font-medium bg-muted/40">
                            <Check className="h-3 w-3 mr-1 text-primary" /> {tr(prog)}
                          </Badge>
                        ))}
                        {centre.programsAvailable?.length > 3 && (
                          <Badge variant="outline" className="text-[11px] text-muted-foreground">
                            +{centre.programsAvailable.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    {centre.facilities && centre.facilities.length > 0 && (
                      <div className="pt-2 space-y-1.5">
                        <div className="text-[11px] uppercase tracking-wider font-bold text-muted-foreground">
                          {language === "ja" ? "設備・施設" : "Facilities"}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {centre.facilities.slice(0, 4).map((fac: string, fIdx: number) => (
                            <span
                              key={fIdx}
                              className="inline-flex items-center text-[11px] px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-medium"
                            >
                              {tr(fac)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(centre.upcomingBatchDate || centre.availableSeats) && (
                      <div className="p-2.5 rounded-md bg-accent/10 border border-accent/20 flex items-center justify-between text-xs mt-2">
                        <div className="flex items-center gap-1.5 text-foreground font-medium">
                          <Calendar className="h-3.5 w-3.5 text-accent" />
                          <span>{tr(centre.upcomingBatchDate) || "Rolling"}</span>
                        </div>
                        {centre.availableSeats && (
                          <span className="font-bold text-primary text-[11px]">{tr(centre.availableSeats)}</span>
                        )}
                      </div>
                    )}
                  </CardContent>

                  <CardFooter className="p-5 sm:p-6 pt-3 border-t border-border/60 flex items-center gap-2 bg-muted/10">
                    <Button
                      size="sm"
                      className="flex-1 rounded-full text-xs font-semibold shadow-xs"
                      onClick={() => handleOpenEnquiry(centre)}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      {language === "ja" ? "受講相談" : "Enrol / Book Counselling"}
                    </Button>

                    {centre.googleMapUrl && (
                      <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="rounded-full text-xs font-semibold px-3 border-border"
                      >
                        <a href={centre.googleMapUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3.5 w-3.5 mr-1" />
                          {language === "ja" ? "地図" : "Directions"}
                        </a>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>

            {filteredCentres.length > INITIAL_VISIBLE_CENTRES && (
              <div className="mt-8 sm:mt-10 flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => setShowAllCentres((prev) => !prev)}
                  className="rounded-full px-7 border-primary/30 hover:border-primary hover:bg-primary/5 font-semibold text-sm gap-2 shadow-xs"
                >
                  {showAllCentres ? (
                    <>
                      <ChevronUp className="h-4 w-4 text-primary" />
                      {language === "ja" ? "表示を減らす" : "Show Fewer Centres"}
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-4 w-4 text-primary" />
                      {language === "ja"
                        ? `さらに表示 (${filteredCentres.length - INITIAL_VISIBLE_CENTRES} 拠点)`
                        : `Show More Centres (${filteredCentres.length - INITIAL_VISIBLE_CENTRES} more)`}
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 sm:py-16 px-4 bg-muted/20 rounded-lg border border-dashed max-w-xl mx-auto space-y-3">
            <MapPin className="h-10 w-10 mx-auto text-muted-foreground/40" />
            <h3 className="text-base sm:text-lg font-bold text-foreground font-headline">
              {language === "ja" ? "センターが見つかりませんでした" : "No Centres Match Your Search"}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {language === "ja"
                ? "地域・都市フィルターをリセットするか、中央ヘルプラインにお問い合わせください。"
                : "Try resetting your region or city filter, or contact our Central Helpline."}
            </p>
            <Button
              size="sm"
              variant="outline"
              className="rounded-full px-6"
              onClick={() => {
                setSelectedRegion("all");
                setSelectedCity("all");
                setSearchQuery("");
                setShowAllCentres(false);
              }}
            >
              Reset Filters
            </Button>
          </div>
        )}

        {/* Quick Helpline / Partner CTA */}
        <div className="mt-14 rounded-xl bg-secondary/50 border p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <Building2 className="h-3.5 w-3.5" />
              {language === "ja" ? "センター開設・提携" : "Open a JESDC Centre in Your City"}
            </div>
            <p className="text-sm text-muted-foreground">
              {cmsPageData?.centralHelpline
                ? `Central Helpline: ${cmsPageData.centralHelpline}`
                : "Don't see a centre near you? Partner with IJCC to establish a JESDC hub in your institution."}
            </p>
          </div>
          <Button asChild className="rounded-full shrink-0">
            <Link href="/jesdc-centres#open-centre">
              {language === "ja" ? "提携案内を見る" : "Explore Partnership"}
            </Link>
          </Button>
        </div>
      </section>

      {/* Enrol / Book Counselling Modal */}
      <Dialog open={isEnquiryModalOpen} onOpenChange={setIsEnquiryModalOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl font-bold flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              {language === "ja" ? "JESDC 受講・相談予約" : "Enrol / Book Counselling"}
            </DialogTitle>
            <DialogDescription>
              {selectedCentreForEnquiry
                ? `Connect directly with ${selectedCentreForEnquiry.name} (${selectedCentreForEnquiry.cityName}).`
                : "Submit your details to connect with your nearest JESDC training centre."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEnquirySubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="enq-name" className="text-xs font-semibold">Full Name *</Label>
              <Input
                id="enq-name"
                placeholder="e.g. Rahul Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="enq-phone" className="text-xs font-semibold">Phone / WhatsApp *</Label>
                <Input
                  id="enq-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="enq-email" className="text-xs font-semibold">Email Address *</Label>
                <Input
                  id="enq-email"
                  type="email"
                  placeholder="rahul@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Preferred Centre</Label>
              <Select
                value={formData.centre}
                onValueChange={(val) => setFormData({ ...formData, centre: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Centre" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nearest Available Centre">Nearest Available Centre</SelectItem>
                  {centresList.map((c: any) => (
                    <SelectItem key={c._id} value={c.name}>
                      {c.name} ({c.cityName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Program / Pathway</Label>
              <Select
                value={formData.program}
                onValueChange={(val) => setFormData({ ...formData, program: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Program" />
                </SelectTrigger>
                <SelectContent>
                  {JESDC_ENROLMENT_PROGRAMS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="enq-msg" className="text-xs font-semibold">Questions / Background (Optional)</Label>
              <Textarea
                id="enq-msg"
                placeholder="Share your education, JLPT level, or career goal..."
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full rounded-full font-semibold">
              {isSubmitting ? "Submitting..." : "Submit Enquiry"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AllJesdcCentresPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto py-16 px-4">
          <div className="h-96 rounded-xl bg-muted/40 animate-pulse border" />
        </div>
      }
    >
      <AllCentresContent />
    </Suspense>
  );
}
