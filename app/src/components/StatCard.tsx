import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';

interface StatCardProps {
  number: number;
  suffix?: string;
  label: string;
}

export default function StatCard({ number, suffix = '', label }: StatCardProps) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.5 });

  return (
    <div ref={ref} className="text-center">
      <p className="text-3xl md:text-4xl font-montserrat font-bold text-gsc-orange mb-1">
        {inView ? <CountUp end={number} duration={2} suffix={suffix} /> : `0${suffix}`}
      </p>
      <p className="text-base font-inter font-medium text-gsc-dark-gray">{label}</p>
    </div>
  );
}
