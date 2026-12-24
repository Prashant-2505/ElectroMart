'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from '@nextui-org/react';
import Buy from './Buy';
import { useAuth } from '@/context/authContext';
import { useCartActions } from '@/context/cartContext';
import { productPayment, productPaymentVerify } from '@/services/payment';
import { orderPaymentFinal } from '@/services/orderPaymentFinal';
import { userUpdate } from '@/services/user';

export default function BuyProduct() {
  const router = useRouter();
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  const [addressInput, setAddressInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [auth, setAuth] = useAuth();
  const { cart, clearCart } = useCartActions();

  const saveAddressAndContinue = async () => {
    const trimmed = addressInput.trim();
    if (trimmed.length < 8) {
      toast.error('Please enter a complete delivery address.');
      return;
    }

    try {
      setIsLoading(true);
      const { data } = await userUpdate({ address: trimmed });
      if (data?.success) {
        setAuth({ ...auth, user: { ...auth.user, address: trimmed } });
        toast.success('Delivery address saved');
        onClose();
        await startCheckout(trimmed);
      } else {
        toast.error(data?.message || 'Could not save address');
      }
    } catch {
      toast.error('Error saving address');
    } finally {
      setIsLoading(false);
    }
  };

  const startCheckout = async (overrideAddress) => {
    if (!auth?.user) {
      toast.error('Please sign in to complete your order.');
      router.push('/login');
      return;
    }

    const shippingAddress = overrideAddress || auth.user.address || '';
    if (!shippingAddress.trim()) {
      setAddressInput('');
      onOpen();
      return;
    }

    try {
      setIsLoading(true);
      const { data } = await productPayment({ cart });

      if (!data?.success || !data?.order) {
        toast.error(
          data?.message || 'Payment gateway is not configured on this environment.'
        );
        return;
      }

      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!razorpayKey || typeof window === 'undefined' || !window.Razorpay) {
        toast.error('Razorpay checkout script is unavailable. Check NEXT_PUBLIC_RAZORPAY_KEY_ID.');
        return;
      }

      const { order } = data;
      const options = {
        key: razorpayKey,
        name: 'ElectroMart',
        currency: order.currency,
        amount: order.amount,
        order_id: order.id,
        description: `ElectroMart Order (${cart.length} items)`,
        prefill: {
          name: auth.user.name || '',
          email: auth.user.email || '',
        },
        theme: { color: '#0F172A' },
        handler: async (response) => {
          try {
            const verifyRes = await productPaymentVerify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (!verifyRes?.data?.success) {
              toast.error('Payment verification failed. Contact support.');
              return;
            }

            const finalRes = await orderPaymentFinal({
              cart,
              shippingAddress,
              payment: {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              },
            });

            if (finalRes?.data?.success) {
              clearCart();
              toast.success('Order placed successfully!');
              router.push('/profile');
            } else {
              toast.error(finalRes?.data?.message || 'Could not record order.');
            }
          } catch {
            toast.error('Error finalizing your order.');
          }
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', () => {
        toast.error('Payment failed. Please try again.');
      });
      paymentObject.open();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Unable to start checkout right now.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Buy makePayment={() => startCheckout()} isLoading={isLoading} />

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center">
        <ModalContent>
          {(close) => (
            <>
              <ModalHeader className="font-display text-lg font-bold text-ink">
                Delivery Address
              </ModalHeader>
              <ModalBody>
                <p className="text-sm text-ink-secondary mb-2">
                  Enter your full street address, city, state, and PIN code.
                </p>
                <textarea
                  rows={3}
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="House/Flat no., Street, Landmark, City, PIN"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:border-accent outline-none text-sm text-ink resize-none"
                />
              </ModalBody>
              <ModalFooter>
                <Button variant="flat" onPress={close}>
                  Cancel
                </Button>
                <Button
                  color="primary"
                  isLoading={isLoading}
                  onPress={saveAddressAndContinue}
                >
                  Save &amp; Checkout
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}