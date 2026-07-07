import type { CourseDetail } from "../data/courses";

interface PaymentSummaryCardProps {
  course: CourseDetail;
  onCancel: () => void;
  onProceed: () => void;
}

const DISCOUNT_LABEL = "Early Bird Discount";
const DISCOUNT_RATE = 0.2;
const GST_RATE = 0.18;

function parseFee(price: string): number {
  const digits = price.replace(/[^0-9]/g, "");
  return digits ? Number(digits) : 0;
}

export default function PaymentSummaryCard({ course, onCancel, onProceed }: PaymentSummaryCardProps) {
  const courseFee = parseFee(course.price);
  const discount = Math.round(courseFee * DISCOUNT_RATE);
  const gst = Math.round((courseFee - discount) * GST_RATE);
  const total = courseFee - discount + gst;

  return (
    <div className="rounded-2xl bg-white p-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold text-sky-700">Payment Summary</h2>
          <div className="mt-4 border-t border-slate-100 pt-6">
            <h3 className="text-base font-semibold text-slate-900">Subscription Details</h3>
            <dl className="mt-4 flex flex-col gap-4 text-sm">
              <Row label="Course Title" value={course.title} />
              <Row label="Content Provider" value={course.contentProvider} />
              <Row label="Course Category" value={course.category} />
              <Row label="Credits" value={String(course.credits)} />
            </dl>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-6">
          <h3 className="text-base font-semibold text-slate-900">Fee Details</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Course Fee</span>
              <span className="font-medium text-slate-900">${courseFee.toLocaleString("en-US")}</span>
            </div>
            <div className="flex items-center justify-between text-rose-500">
              <span>{DISCOUNT_LABEL}</span>
              <span className="font-medium">-${discount.toLocaleString("en-US")}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-slate-600">
              <span>Tax</span>
              <span className="font-medium text-slate-900">${gst.toLocaleString("en-US")}</span>
            </div>
            <div className="flex items-center justify-between text-base font-semibold text-slate-900">
              <span>Total</span>
              <span>${total.toLocaleString("en-US")}</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={onProceed}
              className="flex-1 rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
            >
              Proceed to Pay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center">
      <dt className="w-40 shrink-0 text-slate-500">{label}</dt>
      <dd className="font-semibold text-slate-900">{value}</dd>
    </div>
  );
}
