'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Linkedin } from 'lucide-react';
import { TeamMember as TeamMemberType } from '@/data/team';

interface TeamMemberProps {
  member: TeamMemberType;
  index: number;
}

export default function TeamMember({ member, index }: TeamMemberProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
    >
      <div className="relative">
        {/* Photo with fallback */}
        <div className="aspect-square bg-gradient-to-br from-blue-100 to-purple-100 relative overflow-hidden">
          <Image
            src={member.photo}
            alt={`${member.name} - ${member.role}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={(e) => {
              // Fallback to placeholder if image fails to load
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
          {/* Fallback avatar */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white text-2xl font-bold">
                {member.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
          </div>
        </div>

        {/* LinkedIn overlay */}
        <div className="absolute top-4 right-4">
          <Link
            href={member.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors duration-200 shadow-lg"
            aria-label={`View ${member.name}'s LinkedIn profile`}
          >
            <Linkedin className="w-5 h-5 text-blue-600" />
          </Link>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
        <p className="text-blue-600 font-medium mb-3">{member.role}</p>
        <p className="text-gray-600 text-sm leading-relaxed">{member.bio}</p>
      </div>
    </motion.div>
  );
}