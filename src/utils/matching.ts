import { Country, Scholarship, StudentProfile, StudyField } from '../types';

export interface MatchResult {
  scholarship: Scholarship;
  matchedCriteria: string[];
  unmetCriteria: string[];
  matchCount: number;
  totalCriteria: number;
  percentage: number;
  tier: 'Strong fit' | 'Partial fit' | 'Review requirements';
}

export function computeScholarshipMatch(
  scholarship: Scholarship,
  profile: StudentProfile,
  countries: Country[],
  studyFields: StudyField[]
): MatchResult {
  const matchedCriteria: string[] = [];
  const unmetCriteria: string[] = [];

  const countryObj = countries.find((c) => c.id === scholarship.countryId);
  const countryName = countryObj?.name ?? 'International';
  const scholarshipFieldNames = scholarship.studyFieldIds
    .map((fid) => studyFields.find((sf) => sf.id === fid)?.name)
    .filter(Boolean) as string[];
  const isAllFields = scholarshipFieldNames.some((n) => n.toLowerCase().includes('all fields'));

  // 1. Nationality eligibility
  const nat = profile.nationality.trim().toLowerCase();
  const isOpenToAll = scholarship.eligibleNationalities.some(
    (n) => n.toLowerCase().includes('all') || n.toLowerCase().includes('international')
  );
  if (!nat) {
    unmetCriteria.push('Nationality not added to your profile yet');
  } else if (
    isOpenToAll ||
    scholarship.eligibleNationalities.some((n) => n.toLowerCase().includes(nat))
  ) {
    matchedCriteria.push(
      isOpenToAll
        ? 'Open to international applicants'
        : `Eligible nationality (${profile.nationality})`
    );
  } else {
    unmetCriteria.push(`Restricted to: ${scholarship.eligibleNationalities.slice(0, 3).join(', ')}`);
  }

  // 2. Degree level preference
  if (!profile.preferredDegreeLevels || profile.preferredDegreeLevels.length === 0) {
    unmetCriteria.push('Preferred degree level not specified in profile');
  } else {
    const overlapping = scholarship.degreeLevels.filter((lvl) =>
      profile.preferredDegreeLevels.includes(lvl)
    );
    if (overlapping.length > 0) {
      matchedCriteria.push(`Matches degree level (${overlapping.join(', ')})`);
    } else {
      unmetCriteria.push(`Offered for ${scholarship.degreeLevels.join(', ')}`);
    }
  }

  // 3. Destination preference
  if (!profile.preferredDestinations || profile.preferredDestinations.length === 0) {
    unmetCriteria.push('Preferred study destination not set');
  } else if (
    profile.preferredDestinations.some(
      (d) =>
        d.toLowerCase() === countryName.toLowerCase() ||
        countryName.toLowerCase().includes('multi-country') ||
        d.toLowerCase() === 'any'
    )
  ) {
    matchedCriteria.push(`Matches destination preference (${countryName})`);
  } else {
    unmetCriteria.push(`Hosted in ${countryName}`);
  }

  // 4. Field of study
  const userField = profile.fieldOfStudy.trim().toLowerCase();
  if (!userField) {
    unmetCriteria.push('Field of study not added to your profile');
  } else if (isAllFields) {
    matchedCriteria.push('Accepts applications across all academic disciplines');
  } else if (
    scholarshipFieldNames.some(
      (fn) =>
        fn.toLowerCase().includes(userField) ||
        userField.includes(fn.toLowerCase().split(' ')[0])
    )
  ) {
    matchedCriteria.push(`Aligns with ${profile.fieldOfStudy}`);
  } else {
    unmetCriteria.push(`Focus areas: ${scholarshipFieldNames.join(', ')}`);
  }

  // 5. Funding preference
  if (!profile.fundingPreference || profile.fundingPreference === 'Any') {
    matchedCriteria.push(`Funding offered: ${scholarship.fundingType}`);
  } else if (scholarship.fundingType === profile.fundingPreference) {
    matchedCriteria.push(`Matches funding preference (${scholarship.fundingType})`);
  } else {
    unmetCriteria.push(
      `Offers ${scholarship.fundingType} (preference: ${profile.fundingPreference})`
    );
  }

  const totalCriteria = matchedCriteria.length + unmetCriteria.length;
  const matchCount = matchedCriteria.length;
  const percentage = totalCriteria > 0 ? Math.round((matchCount / totalCriteria) * 100) : 0;

  let tier: MatchResult['tier'] = 'Review requirements';
  if (percentage >= 80) {
    tier = 'Strong fit';
  } else if (percentage >= 50) {
    tier = 'Partial fit';
  }

  return {
    scholarship,
    matchedCriteria,
    unmetCriteria,
    matchCount,
    totalCriteria,
    percentage,
    tier,
  };
}

export function computeProfileCompletion(profile: StudentProfile): {
  percent: number;
  missingFields: string[];
} {
  const checks: { label: string; ok: boolean }[] = [
    { label: 'Full name', ok: Boolean(profile.fullName.trim()) },
    { label: 'Country of residence', ok: Boolean(profile.countryOfResidence.trim()) },
    { label: 'Nationality', ok: Boolean(profile.nationality.trim()) },
    { label: 'Education level', ok: Boolean(profile.educationLevel.trim()) },
    { label: 'Current / previous institution', ok: Boolean(profile.currentInstitution.trim()) },
    { label: 'Field of study', ok: Boolean(profile.fieldOfStudy.trim()) },
    { label: 'Graduation year', ok: Boolean(profile.graduationYear.trim()) },
    {
      label: 'Preferred study destinations',
      ok: profile.preferredDestinations && profile.preferredDestinations.length > 0,
    },
    {
      label: 'Preferred degree level',
      ok: profile.preferredDegreeLevels && profile.preferredDegreeLevels.length > 0,
    },
  ];
  const filled = checks.filter((c) => c.ok).length;
  const missingFields = checks.filter((c) => !c.ok).map((c) => c.label);
  return {
    percent: Math.round((filled / checks.length) * 100),
    missingFields,
  };
}

export function formatDeadlineRelative(deadlineIso: string): {
  label: string;
  urgent: boolean;
  closed: boolean;
  daysLeft: number;
} {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(`${deadlineIso}T00:00:00`);
  if (Number.isNaN(target.getTime())) {
    return { label: 'Check official site', urgent: false, closed: false, daysLeft: 999 };
  }
  const diffMs = target.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (daysLeft < 0) {
    return { label: 'Closed', urgent: false, closed: true, daysLeft };
  }
  if (daysLeft === 0) {
    return { label: 'Closes today', urgent: true, closed: false, daysLeft };
  }
  if (daysLeft <= 21) {
    return { label: `${daysLeft}d left`, urgent: true, closed: false, daysLeft };
  }
  if (daysLeft <= 60) {
    return { label: `${daysLeft}d left`, urgent: false, closed: false, daysLeft };
  }
  return {
    label: target.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    urgent: false,
    closed: false,
    daysLeft,
  };
}
