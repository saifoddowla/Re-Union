import SiteShell from '@/components/SiteShell';
import PageHero from '@/components/ui/PageHero';
import PaperForm from '@/components/registration/PaperForm';
import './paper-form.css';

export const metadata = {
  title: 'রেজিস্ট্রেশন',
  description: 'পুনর্মিলনী রেজিস্ট্রেশন ফরম — অনলাইনে পূরণ করে জমা দিন।',
};

// The registration form is the client-supplied paper design (PaperForm),
// fully functional against POST /api/registrations.
export default function RegistrationPage() {
  return (
    <SiteShell>
      <div className="pmf-hide-print">
        <PageHero
          eyebrow="অনলাইন রেজিস্ট্রেশন"
          title="সদস্য রেজিস্ট্রেশন ফরম"
          subtitle="নিচের ফরমটি পূরণ করে জমা দিন — যাচাইয়ের পর অনুমোদন ও QR এন্ট্রি পাস পাবেন। ফরমটি প্রিন্টও করা যায়।"
        />
      </div>
      <PaperForm />
    </SiteShell>
  );
}
