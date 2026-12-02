import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityPanel } from './components/AccessibilityPanel';
import { CalculationStage } from './components/CalculationStage';
import { ChangeStage } from './components/ChangeStage';
import { Header } from './components/Header';
import { PaymentStage } from './components/PaymentStage';
import { RestartModal } from './components/RestartModal';
import { ShopStage } from './components/ShopStage';
import { StepBar } from './components/StepBar';
import { SuccessStage } from './components/SuccessStage';
import { INITIAL_PRODUCTS } from './data/products';
import type { BasketAction, Product, Stage } from './types/supermarket';

const STAGE_INSTRUCTIONS: Record<Stage, { title: string; subtitle: string }> = {
  shop: {
    title: '1. Διάλεξε τα προϊόντα σου',
    subtitle: 'Πάτησε «Προσθήκη» για κάθε προϊόν που θέλεις.',
  },
  calculation: {
    title: '2. Υπολόγισε πόσο κοστίζουν όλα',
    subtitle: 'Πρόσθεσε τις τιμές των προϊόντων για να βρεις το συνολικό κόστος.',
  },
  payment: {
    title: '3. Πλήρωσε στο ταμείο',
    subtitle: 'Διάλεξε τα χρήματα ώστε να φτάσεις ακριβώς τον στόχο πληρωμής.',
  },
  change: {
    title: '4. Υπολόγισε και σχημάτισε τα ρέστα',
    subtitle: 'Αφαίρεσε το κόστος της αγοράς από τα χρήματα που πλήρωσες.',
  },
  success: {
    title: 'Η αγορά ολοκληρώθηκε!',
    subtitle: 'Υπολόγισες το κόστος, πλήρωσες και σχημάτισες σωστά τα ρέστα.',
  },
};

export default function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    INITIAL_PRODUCTS.map((p) => ({ ...p }))
  );
  const [enabledProductIds, setEnabledProductIds] = useState<Set<string>>(
    () => new Set(INITIAL_PRODUCTS.map((p) => p.id))
  );
  const [caregiverNotice, setCaregiverNotice] = useState('');

  const [productLevel, setProductLevel] = useState<number>(13);
  const [paymentExtra, setPaymentExtra] = useState<number>(0);

  const [stage, setStage] = useState<Stage>('shop');
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [basketHistory, setBasketHistory] = useState<BasketAction[]>([]);

  const [calculationKey, setCalculationKey] = useState(0);
  const [paymentKey, setPaymentKey] = useState(0);
  const [changeKey, setChangeKey] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);

  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [simpleView, setSimpleView] = useState(false);

  const [speaking, setSpeaking] = useState(false);
  const [restartOpen, setRestartOpen] = useState(false);

  const stageHeadingRef = useRef<HTMLHeadingElement>(null);
  const hasNavigatedRef = useRef(false);

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const stopSpeech = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, [speechSupported]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('high-contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('simple-view', simpleView);
  }, [simpleView]);

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const navigateToStage = useCallback(
    (nextStage: Stage) => {
      stopSpeech();
      hasNavigatedRef.current = true;
      setStage(nextStage);
    },
    [stopSpeech]
  );

  useEffect(() => {
    if (!hasNavigatedRef.current) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    requestAnimationFrame(() => {
      stageHeadingRef.current?.focus({ preventScroll: true });
    });
  }, [stage]);

  const visibleProducts = useMemo(
    () => products.filter((p) => enabledProductIds.has(p.id)).slice(0, productLevel),
    [products, enabledProductIds, productLevel]
  );

  const basketTotal = useMemo(
    () => products.reduce((sum, p) => sum + (basket[p.name] || 0) * p.price, 0),
    [products, basket]
  );

  const configLocked = Object.keys(basket).length > 0;

  const handleToggleProductEnabled = (id: string) => {
    setEnabledProductIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size <= 1) {
          setCaregiverNotice('Πρέπει να παραμείνει ενεργό τουλάχιστον 1 προϊόν στο κατάστημα.');
          return prev;
        }
        next.delete(id);
      } else {
        next.add(id);
      }
      setCaregiverNotice('');
      return next;
    });
  };

  const handleProductPriceChange = (id: string, price: number) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, price } : p)));
  };

  const handleAddProduct = (name: string) => {
    setCaregiverNotice('');
    setBasket((prev) => ({ ...prev, [name]: (prev[name] || 0) + 1 }));
    setBasketHistory((prev) => [...prev, { name, delta: 1 }]);
  };

  const handleChangeQuantity = (name: string, delta: number) => {
    setBasket((prev) => {
      const current = prev[name] || 0;
      const nextQty = current + delta;
      const copy = { ...prev };
      if (nextQty <= 0) delete copy[name];
      else copy[name] = nextQty;
      return copy;
    });
    setBasketHistory((prev) => [...prev, { name, delta }]);
  };

  const handleRemoveProduct = (name: string) => {
    setBasket((prev) => {
      const copy = { ...prev };
      delete copy[name];
      return copy;
    });
    setBasketHistory((prev) => prev.filter((action) => action.name !== name));
  };

  const handleUndoProduct = () => {
    const action = basketHistory[basketHistory.length - 1];
    if (!action) return;
    setBasketHistory((prev) => prev.slice(0, -1));
    setBasket((prev) => {
      const current = prev[action.name] || 0;
      const nextQty = current - action.delta;
      const copy = { ...prev };
      if (nextQty <= 0) delete copy[action.name];
      else copy[action.name] = nextQty;
      return copy;
    });
  };

  const handleToggleSpeak = () => {
    if (!speechSupported) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    const { title, subtitle } = STAGE_INSTRUCTIONS[stage];
    const text = `${title}. ${subtitle}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'el-GR';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleConfirmRestart = () => {
    setRestartOpen(false);
    stopSpeech();
    setBasket({});
    setBasketHistory([]);
    setPaidAmount(0);
    setCalculationKey((k) => k + 1);
    setPaymentKey((k) => k + 1);
    setChangeKey((k) => k + 1);
    navigateToStage('shop');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header onRestartClick={() => setRestartOpen(true)} />

      <main className="mx-auto mt-6 mb-14 w-[min(1160px,calc(100%-28px))] flex-1 sm:w-[min(1160px,calc(100%-36px))]">
        <AccessibilityPanel
          largeText={largeText}
          onToggleLargeText={setLargeText}
          highContrast={highContrast}
          onToggleHighContrast={setHighContrast}
          simpleView={simpleView}
          onToggleSimpleView={setSimpleView}
          speechSupported={speechSupported}
          speaking={speaking}
          onToggleSpeak={handleToggleSpeak}
          configLocked={configLocked}
          paymentExtra={paymentExtra}
          onPaymentExtraChange={setPaymentExtra}
          products={products}
          enabledProductIds={enabledProductIds}
          onToggleProductEnabled={handleToggleProductEnabled}
          onProductPriceChange={handleProductPriceChange}
          caregiverNotice={caregiverNotice}
        />

        <StepBar stage={stage} />

        {stage === 'shop' && (
          <ShopStage
            ref={stageHeadingRef}
            visibleProducts={visibleProducts}
            allProducts={products}
            basket={basket}
            basketHistory={basketHistory}
            productLevel={productLevel}
            simpleView={simpleView}
            onProductLevelChange={setProductLevel}
            onAddProduct={handleAddProduct}
            onChangeQuantity={handleChangeQuantity}
            onRemoveProduct={handleRemoveProduct}
            onUndoProduct={handleUndoProduct}
            onProceedToCalculation={() => {
              setCalculationKey((k) => k + 1);
              navigateToStage('calculation');
            }}
          />
        )}

        <div className={stage === 'calculation' ? '' : 'hidden'}>
          <CalculationStage
            key={calculationKey}
            ref={stage === 'calculation' ? stageHeadingRef : undefined}
            allProducts={products}
            basket={basket}
            total={basketTotal}
            onBackToShop={() => navigateToStage('shop')}
            onContinueToPayment={() => {
              setPaymentKey((k) => k + 1);
              navigateToStage('payment');
            }}
          />
        </div>

        <div className={stage === 'payment' ? '' : 'hidden'}>
          <PaymentStage
            key={paymentKey}
            ref={stage === 'payment' ? stageHeadingRef : undefined}
            total={basketTotal}
            paymentExtra={paymentExtra}
            onBackToCalculation={() => navigateToStage('calculation')}
            onPaymentComplete={(paid) => {
              setPaidAmount(paid);
              setChangeKey((k) => k + 1);
              navigateToStage('change');
            }}
          />
        </div>

        <div className={stage === 'change' ? '' : 'hidden'}>
          <ChangeStage
            key={changeKey}
            ref={stage === 'change' ? stageHeadingRef : undefined}
            paid={paidAmount}
            total={basketTotal}
            onBackToPayment={() => navigateToStage('payment')}
            onCompleteSuccess={() => navigateToStage('success')}
          />
        </div>

        {stage === 'success' && (
          <SuccessStage
            ref={stageHeadingRef}
            onNewPurchase={() => setRestartOpen(true)}
          />
        )}
      </main>

      <RestartModal
        open={restartOpen}
        onCancel={() => setRestartOpen(false)}
        onConfirm={handleConfirmRestart}
      />

      <footer className="px-5 pb-7 text-center text-[0.84rem] text-[#6d7a88]">
        Εκπαιδευτική προσομοίωση · Δεν χρησιμοποιούνται πραγματικά χρήματα
      </footer>
    </div>
  );
}
