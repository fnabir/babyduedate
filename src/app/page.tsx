import Header from "@/components/Header";
import Calculator from "@/components/Calculator";
import ResultAndFacts from "@/components/ResultAndFacts";
import Footer from "@/components/Footer";
import InstallPrompt from "@/components/InstallPrompt";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col gap-8 items-center justify-start px-4 lg:px-16 py-12 lg:py-16 leading-relaxed text-lg">
      <Header />
      <Calculator />
      <ResultAndFacts />
      <InstallPrompt />
      <Footer />
    </main>
  );
}
