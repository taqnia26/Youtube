import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4" dir="rtl">
      <div className="max-w-3xl text-center space-y-8">
        <div className="flex justify-center mb-8">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="YTube" className="w-24 h-24" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white leading-tight">
          شاهد المحتوى الذي تحبه، <br/>
          <span className="text-primary">بدون إعلانات.</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          YTube هو منصة مصممة للمستخدمين العرب توفر تجربة مشاهدة هادئة، نظيفة وممتعة. 
          استمتع بالتشغيل في الخلفية وبناء قوائم التشغيل الخاصة بك بدون أي مقاطعات.
        </p>
        <div className="flex items-center justify-center gap-4 pt-8">
          <Link href="/sign-up" className="inline-flex items-center justify-center rounded-full text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8" data-testid="link-get-started">
            ابدأ الآن مجاناً
          </Link>
          <Link href="/home" className="inline-flex items-center justify-center rounded-full text-sm font-medium transition-colors border border-border bg-card hover:bg-accent hover:text-accent-foreground h-12 px-8" data-testid="link-explore">
            استكشف المحتوى
          </Link>
        </div>
      </div>
    </div>
  );
}