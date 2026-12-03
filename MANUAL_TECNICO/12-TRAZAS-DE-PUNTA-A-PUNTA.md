# Parte 12 · Trazas de punta a punta: de la pantalla a la tabla

Cada función de la capa de servicios del cliente se cruza con la ruta de la API que llama, el controlador y el método de servicio que la atienden, y las **tablas que ese método lee o escribe** (directamente o a través de los métodos y servicios que invoca, hasta 5 niveles). Sirve para seguir cualquier acción del usuario hasta la base de datos.

Limitaciones de la extracción: las tablas se deducen de repositorios inyectados, `getRepository`, `manager.*` y SQL escrito a mano; una llamada que se arma dinámicamente puede no aparecer.

## Cliente web

### `authService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `login` |  | `POST /auth/login` | `AuthController.login`<br>Público | `AuthService.login` | `auth_sessions`, `users` |
| `me` |  | `GET /auth/me` | `AuthController.me`<br>Cualquier rol con sesión | `AuthService.me` | `users` |
| `logout` |  | `POST /auth/logout` | `AuthController.logout`<br>Público | `AuthService.logout` | `audit_events`, `auth_sessions` |
| `sessions` |  | `GET /auth/sessions` | `AuthController.sessions`<br>Cualquier rol con sesión | `AuthService.listSessions` | `auth_sessions` |
| `logoutAll` |  | `DELETE /auth/sessions` | `AuthController.logoutAll`<br>Cualquier rol con sesión | `AuthService.logoutAll` | `audit_events`, `auth_sessions` |

### `activationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `request` | RequestTokenPage | `POST /activation/request` | `ActivationController.requestActivation`<br>Público | `ActivationService.requestActivation` | `account_tokens`, `audit_events`, `mail_jobs`, `users` |
| `check` |  | `POST /activation/check` | `ActivationController.check`<br>Público | `ActivationService.checkToken` | `account_tokens` |
| `activate` | SetPasswordPage | `POST /activation/activate` | `ActivationController.activate`<br>Público | `ActivationService.activate` | `account_tokens`, `audit_events`, `users` |
| `forgotPassword` | RequestTokenPage | `POST /activation/forgot-password` | `ActivationController.forgotPassword`<br>Público | `ActivationService.requestPasswordReset` | `account_tokens`, `audit_events`, `mail_jobs`, `users` |
| `resetPassword` | SetPasswordPage | `POST /activation/reset-password` | `ActivationController.resetPassword`<br>Público | `ActivationService.resetPassword` | `account_tokens`, `audit_events`, `auth_sessions`, `users` |

### `mailService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `status` | Mail, Users | `GET /mail/status` | `MailController.status`<br>ADMIN | `MailService.status` |  |
| `verify` | Mail | `POST /mail/verify` | `MailController.verify`<br>ADMIN | `MailService.verify`<br>`MailService.status` |  |
| `test` | Mail | `POST /mail/test` | `MailController.test`<br>ADMIN | `MailService.sendTest` |  |

### `importsService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `preview` | Imports | `POST /imports/:x/preview` | _no encontrada_ |  |  |
| `apply` | Imports | `POST /imports/:x/:x/apply` | _no encontrada_ |  |  |
| `discard` | Imports | `POST /imports/:x/:x/discard` | _no encontrada_ |  |  |
| `list` | Imports | `GET /imports/:x` | _no encontrada_ |  |  |
| `detail` | Imports | `GET /imports/:x/:x` | _no encontrada_ |  |  |

### `profileService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `getMine` | Profile, Projects, Welcome | `GET /profiles/me` | `ProfilesController.getMyProfile`<br>STUDENT | `ProfilesService.getOwnProfile` | `student_profiles` |
| `create` |  | `POST /profiles/me` | `ProfilesController.createMyProfile`<br>STUDENT | `ProfilesService.createMyProfile` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `badges`, `gamification_criteria`, `project_feedback`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests`, `users` |
| `update` | Profile, Welcome | `PATCH /profiles/me` | `ProfilesController.updateMyProfile`<br>STUDENT | `ProfilesService.updateMyProfile` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `badges`, `gamification_criteria`, `project_feedback`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `summary` | Dashboard, Welcome | `GET /profiles/me/summary` | `ProfilesController.getMySummary`<br>STUDENT | `ProfilesService.getSummary` | `academic_areas`, `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `external_certificate_skills`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_free_interests`, `student_interests`, `student_profiles`, `validation_records` |
| `allowedView` | Students | `GET /profiles/:x/allowed` | `ProfilesController.getAllowedView`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `ProfilesService.getAllowedView` | `academic_areas`, `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `external_certificate_skills`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_free_interests`, `student_interests`, `student_profiles`, `teacher_semester_access`, `validation_records` |
| `listStudents` | Students | `GET /profiles/students` | `ProfilesController.listStudents`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `ProfilesService.listStudents` | `teacher_semester_access` |
| `setPreferredAreas` |  | `PUT /profiles/me/preferred-areas` | `ProfilesController.replacePreferredAreas`<br>STUDENT | `ProfilesService.replaceInterests` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `freeInterests` |  | `GET /profiles/me/free-interests` | `ProfilesController.listFreeInterests`<br>STUDENT | `ProfilesService.listFreeInterests` | `student_free_interests`, `student_profiles` |
| `addFreeInterest` |  | `POST /profiles/me/free-interests` | `ProfilesController.addFreeInterest`<br>STUDENT | `ProfilesService.addFreeInterest` | `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_free_interests`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `updateFreeInterest` |  | `PATCH /profiles/me/free-interests/:x` | `ProfilesController.updateFreeInterest`<br>STUDENT | `ProfilesService.updateFreeInterest` | `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_free_interests`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `removeFreeInterest` |  | `DELETE /profiles/me/free-interests/:x` | `ProfilesController.removeFreeInterest`<br>STUDENT | `ProfilesService.removeFreeInterest` | `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_free_interests`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `skillInterests` | Welcome | `GET /profiles/me/skill-interests` | `ProfilesController.getSkillInterests`<br>STUDENT | `ProfilesService.getSkillInterests` | `student_profiles` |
| `replaceSkillInterests` | Profile, Welcome | `PUT /profiles/me/skill-interests` | `ProfilesController.replaceSkillInterests`<br>STUDENT | `ProfilesService.replaceSkillInterests` | `skills`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `replaceInterests` | Profile, Welcome | `PUT /profiles/me/interests` | `ProfilesController.replaceInterests`<br>STUDENT | `ProfilesService.replaceInterests` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `onboarding` | Welcome | `GET /profiles/me/onboarding` | `ProfilesController.onboardingState`<br>STUDENT | `ProfilesService.onboardingState` | `onboarding_runs`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `saveOnboardingStep` | Welcome | `PATCH /profiles/me/onboarding` | `ProfilesController.saveOnboardingStep`<br>STUDENT | `ProfilesService.saveOnboardingStep` | `onboarding_runs`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `completeOnboarding` | Welcome | `POST /profiles/me/onboarding/complete` | `ProfilesController.completeOnboarding`<br>STUDENT | `ProfilesService.completeOnboarding` | `onboarding_runs`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `confirmInstitutional` | Welcome | `POST /profiles/me/onboarding/institutional-confirmation` | `ProfilesController.confirmInstitutional`<br>STUDENT | `ProfilesService.confirmInstitutionalData` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `onboarding_runs`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests`, `users` |
| `onboardingPrivacy` | Welcome | `POST /profiles/me/onboarding/privacy` | `ProfilesController.onboardingPrivacy`<br>STUDENT | `ProfilesService.saveOnboardingPrivacy` | `audit_events`, `onboarding_runs`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `visibility` |  | `GET /profiles/me/visibility` | `ProfilesController.getMyVisibility`<br>STUDENT | `ProfilesService.getVisibility` | `student_profiles` |
| `setVisibility` | Privacy | `PUT /profiles/me/visibility` | `ProfilesController.updateMyVisibility`<br>STUDENT | `ProfilesService.updateVisibility` | `audit_events`, `student_profiles` |

### `onboardingService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `questionnaire` |  | `GET /onboarding/questionnaire` | `OnboardingController.questionnaire`<br>STUDENT | `OnboardingService.questionnaire` | `academic_areas`, `student_interests`, `student_profiles` |
| `current` |  | `GET /onboarding/me` | `OnboardingController.current`<br>STUDENT | `OnboardingService.current` | `onboarding_answers`, `onboarding_runs`, `student_profiles` |
| `history` |  | `GET /onboarding/me/history` | `OnboardingController.history`<br>STUDENT | `OnboardingService.history` | `onboarding_runs`, `student_profiles` |
| `submit` | QuestionnaireRunner | `POST /onboarding/runs` | `OnboardingController.submit`<br>STUDENT | `OnboardingService.submit` | `academic_areas`, `audit_events`, `onboarding_answers`, `onboarding_runs`, `student_profiles` |
| `confirm` | QuestionnaireRunner | `POST /onboarding/runs/:x/confirm` | `OnboardingController.confirm`<br>STUDENT | `OnboardingService.confirm` | `audit_events`, `onboarding_runs`, `student_interests`, `student_profiles` |

### `catalogService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `areas` | CareerProjects, AreasSkills, Gamification, SkillRequests, LearningResources, Collaboration, Evidences, Profile, Projects, Welcome, StudentProjects, ActivityManager, ProjectContribution | `GET /academic-areas` | `CatalogsController.findAreas`<br>Cualquier rol con sesión | `CatalogsService.findAreas` | `academic_areas` |
| `skills` | CareerProjects, AreasSkills, SkillRequests, LearningResources, Collaboration, Evidences, Profile, Projects, Welcome, ActivityManager, ProjectContribution | `GET /skills` | `CatalogsController.findSkills`<br>Cualquier rol con sesión | `CatalogsService.findSkills` | `skill_area_relations`, `skills` |
| `activityCategories` | ActivityCategories, Activities, ActivityManager | `GET /activity-categories` | `CatalogsController.findActivityCategories`<br>Cualquier rol con sesión | `CatalogsService.findActivityCategories` | `activity_categories` |

### `approvalPolicyService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | LearningResources, StudentPoints | `GET /approval-policies/me` | `ApprovalPoliciesController.mine`<br>TEACHER | `ApprovalPoliciesService.mias` | `approval_policies` |
| `list` | TeacherAutonomy | `GET /approval-policies` | `ApprovalPoliciesController.list`<br>CAREER_DIRECTOR, ADMIN | `ApprovalPoliciesService.list` | `approval_policies`, `users` |
| `grant` | TeacherAutonomy | `POST /approval-policies` | `ApprovalPoliciesController.grant`<br>CAREER_DIRECTOR | `ApprovalPoliciesService.grant` | `approval_policies`, `audit_events`, `users` |
| `revoke` | TeacherAutonomy | `POST /approval-policies/:x/revoke` | `ApprovalPoliciesController.revoke`<br>CAREER_DIRECTOR | `ApprovalPoliciesService.revoke` | `approval_policies`, `audit_events`, `users` |
| `teachers` | TeacherAutonomy | `GET /approval-policies/teachers` | `ApprovalPoliciesController.teachers`<br>CAREER_DIRECTOR, ADMIN | `ApprovalPoliciesService.docentes` | `roles`, `teacher_semester_access`, `users` |
| `directActions` | TeacherAutonomy | `GET /approval-policies/direct-actions` | `ApprovalPoliciesController.directActions`<br>CAREER_DIRECTOR, ADMIN | `ApprovalPoliciesService.historialDirecto` | `approval_policies`, `gamification_criteria`, `gamification_proposals`, `learning_resources`, `student_profiles`, `users` |

### `learningResourceService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `pending` | Approvals, LearningResources | `GET /learning-resources/reviews/pending` | `CatalogsController.pendingLearningResources`<br>CAREER_DIRECTOR, ADMIN | `CatalogsService.pendingLearningResources` | `learning_resource_areas`, `learning_resources`, `stored_files` |
| `review` | LearningResources | `POST /learning-resources/:x/review` | `CatalogsController.reviewLearningResource`<br>CAREER_DIRECTOR, ADMIN | `CatalogsService.reviewLearningResource` | `audit_events`, `learning_resource_areas`, `learning_resources`, `stored_files` |
| `list` | LearningResources, StudentPoints | `GET /learning-resources` | `CatalogsController.findLearningResources`<br>Cualquier rol con sesión | `CatalogsService.findLearningResources` | `learning_resource_areas`, `learning_resources`, `stored_files` |
| `create` | LearningResources | `POST /learning-resources` | `CatalogsController.createLearningResource`<br>CAREER_DIRECTOR, ADMIN, TEACHER | `CatalogsService.createLearningResource` | `academic_areas`, `approval_policies`, `audit_events`, `gamification_criteria`, `learning_resource_areas`, `learning_resource_skills`, `learning_resources`, `skills`, `stored_files`, `teacher_semester_access` |
| `update` | LearningResources | `PATCH /learning-resources/:x` | `CatalogsController.updateLearningResource`<br>CAREER_DIRECTOR, ADMIN, TEACHER | `CatalogsService.updateLearningResource` | `academic_areas`, `approval_policies`, `gamification_criteria`, `learning_resource_areas`, `learning_resource_skills`, `learning_resources`, `skills`, `stored_files`, `teacher_semester_access` |

### `collaborationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `publicProfile` | Profile | `GET /public/profiles/:x` | `CollaborationController.publicProfile`<br>Público | `PublicProfileService.findBySlug` | `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `affinity_snapshots`, `external_certificate_skills`, `external_certificates`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_contact_channels`, `student_profiles`, `validation_records` |
| `myPublicLink` | PublicProfile, Collaboration, Profile | `GET /profiles/me/public-link` | `CollaborationController.myPublicLink`<br>STUDENT | `PublicProfileService.myLink` | `student_profiles` |
| `setPhoto` | Profile | `PUT /profiles/me/photo` | `CollaborationController.setPhoto`<br>STUDENT | `PublicProfileService.setPhoto` | `stored_files`, `student_profiles` |
| `removePhoto` | Profile | `DELETE /profiles/me/photo` | `CollaborationController.removePhoto`<br>STUDENT | `PublicProfileService.removePhoto` | `student_profiles` |
| `rotatePublicLink` | Collaboration | `POST /profiles/me/public-link/rotate` | `CollaborationController.rotateSlug`<br>STUDENT | `PublicProfileService.rotateSlug` | `student_profiles` |
| `requestContact` | PublicProfile, Collaboration | `POST /contacts/requests` | `CollaborationController.requestContact`<br>STUDENT | `ContactsService.request` | `contact_requests`, `contacts`, `student_profiles` |
| `receivedRequests` | Collaboration | `GET /contacts/requests/received` | `CollaborationController.receivedRequests`<br>STUDENT | `ContactsService.received` | `contact_requests` |
| `sentRequests` | Collaboration | `GET /contacts/requests/sent` | `CollaborationController.sentRequests`<br>STUDENT | `ContactsService.sent` | `contact_requests` |
| `decideContactRequest` | Collaboration | `PATCH /contacts/requests/:x` | `CollaborationController.decideRequest`<br>STUDENT | `ContactsService.decide` | `audit_events`, `contact_requests`, `student_profiles` |
| `cancelContactRequest` | Collaboration | `DELETE /contacts/requests/:x` | `CollaborationController.cancelRequest`<br>STUDENT | `ContactsService.cancel` | `contact_requests` |
| `contacts` | Collaboration, Projects | `GET /contacts` | `CollaborationController.listContacts`<br>STUDENT | `ContactsService.list` | `contact_notes`, `contacts`, `student_contact_channels` |
| `removeContact` | Collaboration | `DELETE /contacts/:x` | `CollaborationController.removeContact`<br>STUDENT | `ContactsService.remove` | `contacts` |
| `createTeamNeed` | Collaboration | `POST /team-needs` | `CollaborationController.createNeed`<br>STUDENT | `TeamsService.createNeed` | `team_need_areas`, `team_need_skills`, `team_needs` |
| `openNeeds` | Collaboration | `GET /team-needs` | `CollaborationController.openNeeds`<br>STUDENT | `TeamsService.openNeeds` | `student_profiles`, `team_applications`, `team_needs`, `teams` |
| `needsForMe` | Collaboration | `GET /team-needs/for-me` | `CollaborationController.needsForMe`<br>STUDENT | `TeamsService.forMe` | `student_interests`, `student_profiles`, `student_skill_interests`, `team_applications`, `team_needs`, `teams` |
| `searchPeople` | Collaboration | `GET /contacts/search` | `CollaborationController.searchContacts`<br>STUDENT | `ContactsService.search` | `contact_requests`, `contacts`, `student_profiles` |
| `myNeeds` | Collaboration | `GET /team-needs/mine` | `CollaborationController.myNeeds`<br>STUDENT | `TeamsService.myNeeds` | `team_needs` |
| `updateTeamNeed` |  | `PATCH /team-needs/:x` | `CollaborationController.updateNeed`<br>STUDENT | `TeamsService.updateNeed` | `team_need_areas`, `team_need_skills`, `team_needs` |
| `teamSuggestions` | Collaboration | `GET /team-needs/:x/suggestions` | `CollaborationController.suggestions`<br>STUDENT | `TeamsService.suggestions` | `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `external_certificate_skills`, `external_certificates`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_profiles`, `team_invitations`, `team_members`, `team_needs`, `teams`, `validation_records` |
| `createTeam` | Collaboration | `POST /team-needs/:x/team` | `CollaborationController.createTeam`<br>STUDENT | `TeamsService.createTeam` | `ai_assistance_runs`, `audit_events`, `team_members`, `team_needs`, `teams` |
| `myTeams` | Collaboration, Projects | `GET /teams/mine` | `CollaborationController.myTeams`<br>STUDENT | `TeamsService.myTeams` | `activities`, `activity_registrations`, `activity_skills`, `external_certificate_skills`, `external_certificates`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_profiles`, `team_members`, `teams`, `validation_records` |
| `renameTeam` | Collaboration | `PATCH /teams/:x` | `CollaborationController.renameTeam`<br>STUDENT | `TeamsService.renameTeam` | `ai_assistance_runs`, `audit_events`, `teams` |
| `inviteToTeam` | Collaboration | `POST /teams/:x/invitations` | `CollaborationController.invite`<br>STUDENT | `TeamsService.invite` | `student_profiles`, `team_invitations`, `team_members`, `team_needs`, `teams` |
| `myTeamInvitations` | Collaboration | `GET /teams/invitations/mine` | `CollaborationController.myInvitations`<br>STUDENT | `TeamsService.myInvitations` | `team_invitations` |
| `decideTeamInvitation` | Collaboration | `PATCH /teams/invitations/:x` | `CollaborationController.decideInvitation`<br>STUDENT | `TeamsService.decideInvitation` | `audit_events`, `student_profiles`, `team_invitations`, `team_members`, `team_needs` |
| `applyToNeed` | Collaboration | `POST /team-needs/:x/applications` | `CollaborationController.apply`<br>STUDENT | `TeamApplicationsService.apply` | `audit_events`, `student_profiles`, `team_applications`, `team_members`, `team_needs`, `teams` |
| `applicationsForNeed` | Collaboration | `GET /team-needs/:x/applications` | `CollaborationController.applicationsForNeed`<br>STUDENT | `TeamApplicationsService.forNeed` | `activities`, `activity_registrations`, `activity_skills`, `external_certificate_skills`, `external_certificates`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_profiles`, `team_applications`, `team_needs`, `validation_records` |
| `myApplications` | Collaboration | `GET /team-applications/mine` | `CollaborationController.myApplications`<br>STUDENT | `TeamApplicationsService.mine` | `team_applications` |
| `decideApplication` | Collaboration | `PATCH /team-applications/:x` | `CollaborationController.decideApplication`<br>STUDENT | `TeamApplicationsService.decide` | `audit_events`, `team_applications`, `team_members`, `team_needs`, `teams` |
| `withdrawApplication` | Collaboration | `DELETE /team-applications/:x` | `CollaborationController.withdrawApplication`<br>STUDENT | `TeamApplicationsService.withdraw` | `team_applications` |
| `myChannels` | Collaboration | `GET /profiles/me/contact-channels` | `CollaborationController.myChannels`<br>STUDENT | `ContactsService.myChannels` | `student_contact_channels` |
| `saveChannels` | Collaboration | `PUT /profiles/me/contact-channels` | `CollaborationController.saveChannels`<br>STUDENT | `ContactsService.saveChannels` | `student_contact_channels` |
| `saveContactNote` | Collaboration | `PATCH /contacts/:x/note` | `CollaborationController.saveNote`<br>STUDENT | `ContactsService.saveNote` | `contact_notes`, `contacts`, `student_contact_channels` |

### `gamificationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `myProgress` | Progress | `GET /gamification/me` | `GamificationController.myProgress`<br>STUDENT | `GamificationService.summary` | `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `gamification_events`, `student_badges`, `student_points`, `student_profiles` |
| `wallet` | Profile, Progress | `GET /gamification/me/wallet` | `GamificationExtrasController.wallet`<br>STUDENT | `GamificationExtrasService.balance`<br>`GamificationExtrasService.periods`<br>`GamificationExtrasService.myRedemptions` | `reward_redemptions`, `student_points` |
| `scopePoints` | StudentPoints | `GET /gamification/scope-points` | `GamificationExtrasController.scopePoints`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `GamificationExtrasService.scopePoints`<br>`AuditService.record` | `audit_events`, `gamification_events`, `teacher_semester_access` |
| `availableCriteria` | LearningResources, StudentPoints, ActivityManager | `GET /gamification-criteria/available` | `CatalogsController.availableCriteria`<br>ADMIN, CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY | `CatalogsService.availableParticipationCriteria` | `gamification_criteria` |
| `proposals` | Approvals, StudentPoints | `GET /gamification/proposals` | `GamificationExtrasController.listProposals`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `GamificationProposalsService.list` | `gamification_criteria`, `learning_resources`, `projects`, `student_profiles`, `users` |
| `propose` | StudentPoints | `POST /gamification/proposals` | `GamificationExtrasController.propose`<br>TEACHER | `GamificationProposalsService.propose` | `approval_policies`, `audit_events`, `badges`, `gamification_criteria`, `gamification_events`, `learning_resources`, `project_members`, `projects`, `student_profiles`, `teacher_semester_access`, `users` |
| `studentHistory` | StudentPoints | `GET /gamification/students/:x/history` | `GamificationExtrasController.history`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `GamificationProposalsService.historial` | `activities`, `activity_registrations`, `audit_events`, `gamification_criteria`, `gamification_events`, `learning_resources`, `projects`, `student_profiles`, `teacher_semester_access`, `users` |
| `reviewProposal` | StudentPoints | `POST /gamification/proposals/:x/review` | `GamificationExtrasController.reviewProposal`<br>CAREER_DIRECTOR, ADMIN | `GamificationProposalsService.review` | `audit_events`, `badges`, `gamification_criteria`, `learning_resources`, `projects`, `student_profiles`, `users` |

### `trajectoryService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `sections` |  | `GET /trajectory-summary/sections` | `GamificationController.sections`<br>STUDENT | `TrajectorySummaryService.sections` |  |
| `items` |  | `GET /trajectory-summary/items` | `GamificationController.items`<br>STUDENT | `TrajectorySummaryService.eligibleItems` | `activities`, `activity_registrations`, `activity_skills`, `external_certificate_skills`, `external_certificates`, `internal_constancies`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_badges`, `student_profiles`, `validation_records` |
| `history` | Progress | `GET /trajectory/me` | `GamificationController.history`<br>STUDENT | `TrajectorySummaryService.history` | `activity_registrations`, `affinity_results`, `external_certificates`, `internal_constancies`, `project_feedback`, `project_members`, `projects`, `student_profiles`, `team_members`, `validation_records` |
| `preview` | Progress | `POST /trajectory-summary/preview` | `GamificationController.preview`<br>STUDENT | `TrajectorySummaryService.build` | `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `ai_assistance_runs`, `external_certificate_skills`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_badges`, `student_contact_channels`, `student_profiles`, `validation_records` |
| `pdf` | Progress | `POST /trajectory-summary/pdf` | `GamificationController.pdfPost`<br>STUDENT | `TrajectorySummaryService.buildPdf` | `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `ai_assistance_runs`, `audit_events`, `external_certificate_skills`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_badges`, `student_contact_channels`, `student_profiles`, `validation_records` |

### `analyticsService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `myEvolution` |  | `GET /reports/me/evolution` | `ReportsController.myEvolution`<br>STUDENT | `AnalyticsService.studentEvolution`<br>`AnalyticsService.ownProfileId` | `affinity_snapshot_items`, `affinity_snapshots`, `student_profiles` |
| `studentEvolution` |  | `GET /reports/student/:x/evolution` | `ReportsController.studentEvolution`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `AnalyticsService.studentEvolutionForStaff` | `affinity_snapshot_items`, `affinity_snapshots`, `student_profiles`, `teacher_semester_access` |
| `teacherSupportSummary` |  | `GET /reports/teacher/support-summary` | `ReportsController.teacherSupportSummary`<br>TEACHER, ADMIN | `AnalyticsService.teacherSupportSummary` | `teacher_semester_access` |
| `directorTrends` | Analytics, Trends | `GET /reports/director/trends` | `ReportsController.directorTrends`<br>CAREER_DIRECTOR, ADMIN | `AnalyticsService.directorTrends` | `academic_areas`, `affinity_snapshot_items`, `affinity_snapshots`, `projects`, `recommendations` |
| `directorAffinityMap` | AffinityMap | `GET /reports/director/affinity-map` | `ReportsController.directorAffinityMap`<br>CAREER_DIRECTOR, ADMIN | `AnalyticsService.directorAffinityMap` |  |
| `societyMetrics` | Dashboard, Metrics, Participants | `GET /reports/society/activities` | `ReportsController.societyMetrics`<br>SCIENTIFIC_SOCIETY, ADMIN | `AnalyticsService.societyMetrics` | `activities`, `activity_registrations` |

### `activityService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `page` | Activities | `GET /activities` | `ActivitiesController.findAll`<br>Cualquier rol con sesión | `ActivitiesService.findPage`<br>`ActivitiesService.findAll` | `activities`, `activity_areas`, `activity_contacts`, `activity_images`, `activity_registrations`, `activity_responsibles`, `stored_files`, `student_profiles`, `teacher_semester_access`, `users` |
| `list` |  | `GET /activities` | `ActivitiesController.findAll`<br>Cualquier rol con sesión | `ActivitiesService.findPage`<br>`ActivitiesService.findAll` | `activities`, `activity_areas`, `activity_contacts`, `activity_images`, `activity_registrations`, `activity_responsibles`, `stored_files`, `student_profiles`, `teacher_semester_access`, `users` |
| `get` | Activities, ActivityManager | `GET /activities/:x` | `ActivitiesController.findOne`<br>Cualquier rol con sesión | `ActivitiesService.findOneForStudent`<br>`ActivitiesService.findOneForStaff` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `stored_files`, `student_profiles`, `teacher_semester_access`, `users` |
| `duplicate` | ActivityManager | `POST /activities/:x/duplicate` | `ActivitiesController.duplicate`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.duplicate` | `academic_areas`, `activities`, `activity_areas`, `activity_categories`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `activity_skills`, `audit_events`, `gamification_criteria`, `skills`, `stored_files`, `student_profiles`, `teacher_semester_access`, `users` |
| `favorite` | Activities, ParaTi | `PUT /activities/:x/favorite` | `ActivitiesController.marcarFavorita`<br>Cualquier rol con sesión | `ActivitiesService.setFavorite` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `stored_files`, `teacher_semester_access`, `users` |
| `unfavorite` | Activities, ParaTi | `DELETE /activities/:x/favorite` | `ActivitiesController.quitarFavorita`<br>Cualquier rol con sesión | `ActivitiesService.setFavorite` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `stored_files`, `teacher_semester_access`, `users` |
| `responsibles` | Activities | `GET /activities/responsibles` | `ActivitiesController.responsables`<br>Cualquier rol con sesión | `ActivitiesService.responsablesPublicados` | `activities`, `activity_responsibles`, `roles`, `users` |
| `deleteDraft` | ActivityManager | `DELETE /activities/:x` | `ActivitiesController.deleteDraft`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.deleteDraft` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `activity_reviews`, `audit_events`, `external_certificates`, `internal_constancies`, `project_evidences`, `stored_files`, `teacher_semester_access`, `team_needs` |
| `create` | ActivityManager | `POST /activities` | `ActivitiesController.create`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.create` | `academic_areas`, `activities`, `activity_areas`, `activity_categories`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `activity_skills`, `audit_events`, `gamification_criteria`, `skills`, `stored_files`, `student_profiles`, `teacher_semester_access`, `users` |
| `update` | ActivityManager | `PATCH /activities/:x` | `ActivitiesController.update`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.update` | `academic_areas`, `activities`, `activity_areas`, `activity_categories`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `activity_skills`, `audit_events`, `badges`, `gamification_criteria`, `recommendations`, `skills`, `stored_files`, `student_points`, `student_profiles`, `teacher_semester_access`, `users` |
| `registerInterest` |  | `POST /activities/:x/register-interest` | `ActivitiesController.registerInterest`<br>STUDENT | `ActivitiesService.registerInterest` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `audit_events`, `stored_files`, `student_profiles`, `teacher_semester_access` |
| `register` | Activities | `POST /activities/:x/register` | `ActivitiesController.register`<br>STUDENT | `ActivitiesService.register` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `audit_events`, `stored_files`, `student_profiles`, `teacher_semester_access` |
| `cancelRegistration` | Activities | `POST /activities/:x/cancel-registration` | `ActivitiesController.cancelRegistration`<br>STUDENT | `ActivitiesService.cancelRegistration` | `activities`, `activity_registrations`, `student_profiles` |
| `confirm` | ActivityManager | `PATCH /activities/:x/confirm-participation` | `ActivitiesController.confirmParticipation`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.confirmParticipation` | `academic_areas`, `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `stored_files`, `student_interests`, `student_points`, `student_profiles`, `teacher_semester_access`, `users` |
| `participants` | ActivityManager | `GET /activities/:x/participants` | `ActivitiesController.getParticipants`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.getParticipants` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `stored_files`, `teacher_semester_access`, `users` |
| `closeAttendance` | ActivityManager | `POST /activities/:x/attendance/close` | `ActivitiesController.closeAttendance`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.closeAttendance` | `academic_areas`, `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `audit_events`, `badges`, `gamification_criteria`, `project_feedback`, `recommendations`, `stored_files`, `student_points`, `student_profiles`, `teacher_semester_access`, `users` |
| `correctParticipation` | ActivityManager | `POST /activities/:x/participation-correction` | `ActivitiesController.correctParticipation`<br>CAREER_DIRECTOR, ADMIN | `ActivitiesService.correctParticipation` | `academic_areas`, `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `gamification_events`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `stored_files`, `student_interests`, `student_points`, `student_profiles`, `teacher_semester_access` |
| `managed` | ActivityManager | `GET /activities/managed` | `ActivitiesController.findManaged`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.findManagedBy` | `activities`, `activity_contacts`, `activity_images`, `activity_responsibles`, `stored_files`, `teacher_semester_access`, `users` |
| `submit` | ActivityManager | `POST /activities/:x/submit` | `ActivitiesController.submit`<br>TEACHER, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.submitForReview` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `activity_reviews`, `audit_events`, `stored_files`, `teacher_semester_access`, `users` |
| `cancelSubmission` | ActivityManager | `POST /activities/:x/cancel-submission` | `ActivitiesController.cancelSubmission`<br>TEACHER, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.cancelSubmission` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `activity_reviews`, `audit_events`, `stored_files`, `teacher_semester_access` |
| `review` | Approvals | `POST /activities/:x/review` | `ActivitiesController.reviewActivity`<br>CAREER_DIRECTOR | `ActivitiesService.review` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `activity_reviews`, `audit_events`, `stored_files`, `teacher_semester_access`, `users` |
| `pendingReviews` | Approvals | `GET /activities/reviews/pending` | `ActivitiesController.pendingReviews`<br>CAREER_DIRECTOR | `ActivitiesService.pendingReviews` | `activities`, `activity_gamification_rules` |
| `reviewHistory` | Approvals | `GET /activities/:x/reviews` | `ActivitiesController.reviewHistory`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.reviewHistory` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `activity_reviews`, `stored_files`, `teacher_semester_access`, `users` |
| `people` | PersonPicker | `GET /activities/people` | `ActivitiesController.people`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.candidatos` | `teacher_semester_access`, `users` |
| `myScope` | LearningResources, ActivityManager | `GET /activities/my-scope` | `ActivitiesController.myScope`<br>TEACHER | `ActivitiesService.myScope` | `teacher_semester_access` |
| `myRegistrations` | Activities | `GET /activities/my-registrations` | `ActivitiesController.myRegistrations`<br>STUDENT | `ActivitiesService.findMyRegistrations` | `activity_registrations`, `student_profiles` |

### `projectService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | Projects | `GET /projects/my` | `ProjectsController.findMine`<br>STUDENT | `ProjectsService.findMine` | `project_members`, `projects`, `student_profiles` |
| `get` | StudentProjects, ProjectContribution | `GET /projects/:x` | `ProjectsController.findOne`<br>STUDENT, TEACHER, ADMIN | `ProjectsService.findOneForUser` | `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `create` | Projects | `POST /projects` | `ProjectsController.create`<br>STUDENT | `ProjectsService.create`<br>`ProjectMembersService.inviteTeam` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `gamification_criteria`, `github_api_cache`, `project_areas`, `project_events`, `project_evidences`, `project_feedback`, `project_invitations`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `skills`, `student_points`, `student_profiles`, `team_members`, `teams` |
| `images` | ProjectImages | `GET /projects/:x/images` | `ProjectGalleryController.list`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ProjectGalleryService.list` | `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `addImage` | ProjectImages | `POST /projects/:x/images` | `ProjectGalleryController.add`<br>STUDENT | `ProjectGalleryService.add` | `project_images`, `projects`, `stored_files` |
| `updateImage` | ProjectImages | `PATCH /projects/:x/images/:x` | `ProjectGalleryController.update`<br>STUDENT | `ProjectGalleryService.update` | `project_images`, `projects` |
| `removeImage` | ProjectImages | `DELETE /projects/:x/images/:x` | `ProjectGalleryController.remove`<br>STUDENT | `ProjectGalleryService.remove` | `project_images`, `projects` |
| `community` | CareerProjects | `GET /projects/community` | `ProjectGalleryController.community`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ProjectGalleryService.community` | `academic_areas`, `project_areas`, `project_images`, `project_members`, `project_skills`, `projects`, `skills`, `stored_files`, `teacher_semester_access`, `users` |
| `communityOwners` | CareerProjects | `GET /projects/community/owners` | `ProjectGalleryController.owners`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ProjectGalleryService.responsables` | `projects`, `teacher_semester_access` |
| `points` | StudentProjects | `GET /projects/:x/points` | `ProjectsController.points`<br>STUDENT, TEACHER, ADMIN | `ProjectsService.pointsForProject` | `gamification_criteria`, `gamification_events`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams`, `users` |
| `analyzeRepository` | RepositoryAnalyzer | `POST /projects/repository/analyze` | `ProjectsController.analyzeRepository`<br>STUDENT | `ProjectsService.analyzeRepository` | `academic_areas`, `github_api_cache`, `skill_area_relations`, `skill_requests`, `skills`, `student_profiles` |
| `invite` | Projects | `POST /projects/:x/invitations` | `ProjectsController.invite`<br>STUDENT, ADMIN | `ProjectMembersService.invite` | `audit_events`, `project_events`, `project_invitations`, `project_members`, `projects`, `student_profiles` |
| `update` | Projects, ProjectReadiness | `PATCH /projects/:x` | `ProjectsController.update`<br>STUDENT, ADMIN | `ProjectsService.update` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `audit_events`, `badges`, `gamification_criteria`, `github_api_cache`, `project_areas`, `project_events`, `project_evidences`, `project_feedback`, `project_invitations`, `project_link_checks`, `project_member_skills`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `skills`, `student_points`, `student_profiles`, `team_members`, `teams` |
| `readiness` | ProjectReadiness | `GET /projects/:x/readiness` | `ProjectsController.readiness`<br>STUDENT, ADMIN | `ProjectsService.readinessForUser` | `project_areas`, `project_evidences`, `project_invitations`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects` |
| `publicView` | PublicProject | `GET /projects/public/:x` | `ProjectsController.findPublic`<br>Público | `ProjectsService.findPublic` | `projects` |
| `institutional` | StudentPoints | `GET /projects/institutional` | `ProjectsController.findForTeacher`<br>TEACHER, ADMIN | `ProjectsService.findForTeacher` | `project_areas`, `teacher_semester_access` |
| `members` | StudentProjects | `GET /projects/:x/members` | `ProjectsController.listMembers`<br>STUDENT, TEACHER, ADMIN | `ProjectsService.findOneForUser`<br>`ProjectMembersService.listMembers` | `project_members`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |

### `projectFeedbackService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `list` | Projects, StudentProjects | `GET /projects/:x/feedback` | `ProjectFeedbackController.list`<br>STUDENT, TEACHER, ADMIN | `ProjectFeedbackService.listForProject` | `project_feedback`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `create` | StudentProjects | `POST /projects/:x/feedback` | `ProjectFeedbackController.create`<br>TEACHER | `ProjectFeedbackService.assertIsTeacher`<br>`ProjectFeedbackService.create` | `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `gamification_criteria`, `project_events`, `project_evidences`, `project_feedback`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `student_points`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `update` | StudentProjects | `PATCH /projects/:x/feedback/:x` | `ProjectFeedbackController.update`<br>TEACHER | `ProjectFeedbackService.assertIsTeacher`<br>`ProjectFeedbackService.update` | `project_feedback`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |

### `uploadService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `upload` | LearningResources, Evidences, Profile, Projects, ActivityManager, CertificadoInstitucional, ModeloDeReferencia, ProjectImages | `POST /uploads` | `UploadsController.upload`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `UploadsService.store` | `audit_events`, `stored_files` |
| `fileUrl` | PublicProfile, ArchivoProtegido | _(sin llamada HTTP directa)_ | | | |

### `validationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `forResource` | Evidences | `GET /validation/:x/:x` | `ValidationController.forResource`<br>STUDENT, ADMIN | `ValidationService.findForOrFail`<br>`Repository<ExternalCertificate>.findOne`<br>`ValidationService.puedeRecomprobar`<br>`ValidationService.validationStatusView`<br>`ValidationService.canRequestManualReview` | `validation_records` |
| `queue` |  | `GET /validation/queue` | `ValidationController.queue`<br>ADMIN | `ValidationService.queueStats` | `validation_records` |

### `verifiedEmailService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `list` | CorreosComprobados | `GET /verified-emails` | `VerifiedEmailsController.list`<br>STUDENT | `VerifiedEmailsService.list` | `student_verified_emails` |
| `add` | CorreosComprobados | `POST /verified-emails` | `VerifiedEmailsController.add`<br>STUDENT | `VerifiedEmailsService.request` | `student_verified_emails`, `users` |
| `resend` | CorreosComprobados | `POST /verified-emails/:x/resend` | `VerifiedEmailsController.resend`<br>STUDENT | `VerifiedEmailsService.list`<br>`VerifiedEmailsService.request` | `student_verified_emails`, `users` |
| `confirm` | CorreosComprobados | `POST /verified-emails/:x/confirm` | `VerifiedEmailsController.confirm`<br>STUDENT | `VerifiedEmailsService.confirm` | `audit_events`, `external_certificates`, `stored_files`, `student_profiles`, `student_verified_emails`, `validation_records` |
| `remove` | CorreosComprobados | `DELETE /verified-emails/:x` | `VerifiedEmailsController.remove`<br>STUDENT | `VerifiedEmailsService.remove` | `audit_events`, `external_certificates`, `stored_files`, `student_profiles`, `student_verified_emails`, `validation_records` |

### `skillRequestService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `list` | SkillRequests | `GET /skill-requests` | `ProjectsAdminController.list`<br>ADMIN | `ProjectsService.listSkillRequests` | `skill_requests`, `users` |
| `decide` | SkillRequests | `POST /skill-requests/:x/decision` | `ProjectsAdminController.decide`<br>ADMIN | `ProjectsService.decideSkillRequest` | `academic_areas`, `audit_events`, `skill_area_relations`, `skill_requests`, `skills` |

### `projectDetailService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `removeMember` | ProjectContribution | `DELETE /projects/:x/members/:x` | `ProjectsController.removeMember`<br>STUDENT, ADMIN | `ProjectMembersService.removeMember` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_events`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `team_members`, `teams` |
| `suggestions` | ProjectTechnicalCheck | `GET /projects/:x/suggestions` | `ProjectsController.suggestions`<br>STUDENT | `ProjectsService.suggestions` | `academic_areas`, `project_repository_checks`, `project_skills`, `projects`, `skill_area_relations`, `skill_requests`, `skills` |
| `acceptSuggestion` | ProjectTechnicalCheck | `POST /projects/:x/suggestions/accept` | `ProjectsController.acceptSuggestion`<br>STUDENT | `ProjectsService.acceptSuggestion` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `gamification_criteria`, `project_areas`, `project_events`, `project_evidences`, `project_feedback`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `skill_area_relations`, `skill_requests`, `skills`, `student_points`, `student_profiles` |
| `dismissSuggestion` | ProjectTechnicalCheck | `POST /projects/:x/suggestions/dismiss` | `ProjectsController.dismissSuggestion`<br>STUDENT | `ProjectsService.dismissSuggestion` | `academic_areas`, `project_repository_checks`, `project_skills`, `projects`, `skill_area_relations`, `skill_requests`, `skills` |
| `requestSkill` | ProjectTechnicalCheck | `POST /projects/:x/suggestions/request-skill` | `ProjectsController.requestSkill`<br>STUDENT | `ProjectsService.requestSkill` | `audit_events`, `projects`, `skill_requests`, `users` |
| `galleryConsent` | ProjectContribution | `PUT /projects/:x/my-gallery-consent` | `ProjectsController.setMyGalleryConsent`<br>STUDENT | `ProjectsService.setMyGalleryConsent` | `audit_events`, `project_events`, `project_members` |
| `membersDetailed` | ProjectContribution | `GET /projects/:x/members/detailed` | `ProjectsController.listMembersDetailed`<br>STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `ProjectsService.listMembersDetailed` | `project_members`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `confirmMyContribution` | ProjectContribution | `PUT /projects/:x/my-contribution` | `ProjectsController.confirmMyContribution`<br>STUDENT | `ProjectsService.confirmMyContribution` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_events`, `project_evidences`, `project_feedback`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `recommendations`, `skills`, `student_interests`, `student_points`, `student_profiles` |
| `proposeContribution` |  | `PATCH /projects/:x/members/:x/contribution` | `ProjectsController.proposeContribution`<br>STUDENT, ADMIN | `ProjectsService.proposeContribution` | `audit_events`, `project_events`, `project_members`, `projects` |
| `checks` | ProjectTechnicalCheck | `GET /projects/:x/checks` | `ProjectsController.externalChecks`<br>STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `ProjectsService.externalChecks` | `project_link_checks`, `project_repository_checks`, `project_skills`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `confirmSkill` | StudentProjects | `POST /projects/:x/feedback/skills/:x` | `ProjectFeedbackController.confirmSkill`<br>TEACHER | `ProjectFeedbackService.confirmSkill` | `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `gamification_criteria`, `project_events`, `project_evidences`, `project_feedback`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `student_points`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `requestCorrection` | ProjectContribution | `POST /projects/:x/my-contribution/correction` | `ProjectsController.requestCorrection`<br>STUDENT | `ProjectsService.requestCorrection` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_events`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `student_interests`, `student_points`, `student_profiles` |
| `recheck` | ProjectTechnicalCheck | `POST /projects/:x/checks/recheck` | `ProjectsController.recheck`<br>STUDENT, ADMIN | `ProjectsService.recheckExternalSources` | `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `gamification_criteria`, `github_api_cache`, `project_events`, `project_evidences`, `project_feedback`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `student_points`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `timeline` | Projects | `GET /projects/:x/timeline` | `ProjectsController.timeline`<br>STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `ProjectsService.timeline` | `project_events`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |

### `evidenceService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `create` |  | `POST /evidences` | `EvidencesController.create`<br>STUDENT, ADMIN | `EvidencesService.create` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `stored_files`, `student_interests`, `student_points`, `student_profiles`, `validation_records` |
| `mine` | Evidences | `GET /evidences/my` | `EvidencesController.findMine`<br>STUDENT, ADMIN | `EvidencesService.findMine` | `project_evidences`, `student_profiles` |
| `remove` | Evidences | `DELETE /evidences/:x` | `EvidencesController.remove`<br>STUDENT, ADMIN | `EvidencesService.remove` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `stored_files`, `student_interests`, `student_points`, `student_profiles` |
| `add` | Projects | `POST /projects/:x/evidences` | `ProjectsController.addEvidence`<br>STUDENT, ADMIN | `ProjectsService.addEvidence` | `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `external_certificates`, `gamification_criteria`, `project_events`, `project_evidences`, `project_feedback`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `stored_files`, `student_points`, `student_profiles`, `validation_records` |
| `removeFromProject` |  | `DELETE /projects/:x/evidences/:x` | `ProjectsController.removeEvidence`<br>STUDENT, ADMIN | `ProjectsService.removeEvidence` | `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `gamification_criteria`, `project_events`, `project_evidences`, `project_feedback`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `stored_files`, `student_points`, `student_profiles` |

### `certificateService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | Evidences | `GET /certificates/external/my` | `CertificatesController.findMine`<br>STUDENT | `CertificatesService.findMine` | `external_certificates`, `student_profiles` |
| `create` | Evidences | `POST /certificates/external` | `CertificatesController.create`<br>STUDENT | `CertificatesService.create` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificate_skills`, `external_certificates`, `external_opportunity_validation_references`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `skills`, `stored_files`, `student_interests`, `student_points`, `student_profiles`, `validation_records` |
| `update` |  | `PATCH /certificates/external/:x` | `CertificatesController.update`<br>STUDENT | `CertificatesService.update` | `academic_areas`, `activities`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificate_skills`, `external_certificates`, `external_opportunity_validation_references`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `skills`, `stored_files`, `student_interests`, `student_points`, `student_profiles`, `validation_records` |
| `remove` | Evidences | `DELETE /certificates/external/:x` | `CertificatesController.remove`<br>STUDENT | `CertificatesService.remove` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `stored_files`, `student_interests`, `student_points`, `student_profiles` |
| `check` | Evidences | `POST /certificates/external/:x/check` | `CertificatesController.check`<br>STUDENT | `CertificatesService.check` | `audit_events`, `external_certificates`, `stored_files`, `validation_records` |
| `requestManualReview` | Evidences | `POST /certificates/external/:x/manual-review` | `CertificatesController.requestManualReview`<br>STUDENT | `CertificatesService.requestManualReview` | `audit_events`, `external_certificates`, `validation_records` |
| `eligibleOpportunities` | Evidences | `GET /certificates/external/eligible-opportunities` | `CertificatesController.eligibleOpportunities`<br>STUDENT | `CertificatesService.eligibleOpportunities` | `external_certificates`, `external_opportunity_validation_references`, `student_profiles` |

### `manualReviewService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `pending` | CredentialReviews | `GET /validation/manual-reviews` | `ValidationController.pendingManualReviews`<br>CAREER_DIRECTOR, ADMIN | `ValidationService.pendingManualReviews` | `academic_areas`, `external_certificate_areas`, `external_certificate_skills`, `skills` |
| `decide` | CredentialReviews | `POST /validation/manual-reviews/:x` | `ValidationController.decideManualReview`<br>CAREER_DIRECTOR | `ValidationService.decideManualReview`<br>`ValidationService.validationStatusView` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `validation_records` |
| `recheck` |  | `POST /validation/manual-reviews/:x/recheck` | `ValidationController.recheck`<br>CAREER_DIRECTOR | `ValidationService.recomprobarCredencial` | `audit_events`, `external_certificates`, `stored_files`, `validation_records` |

### `validationReferenceService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `get` | ActivityManager, ModeloDeReferencia | `GET /activities/:x/validation-reference` | `ActivitiesController.getValidationReference`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.getValidationReference` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `external_opportunity_validation_references`, `stored_files`, `teacher_semester_access`, `users` |
| `save` | ActivityManager | `PUT /activities/:x/validation-reference` | `ActivitiesController.saveValidationReference`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.saveValidationReference` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `audit_events`, `external_opportunity_validation_references`, `stored_files`, `teacher_semester_access`, `users` |
| `updateModel` | ModeloDeReferencia | `PUT /activities/:x/validation-reference/model` | `ActivitiesController.updateReferenceModel`<br>TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `ActivitiesService.actualizarModeloDeReferencia` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `audit_events`, `external_opportunity_validation_references`, `stored_files`, `teacher_semester_access` |

### `constancyService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `eligible` | Constancies, CertificadoInstitucional | `GET /constancies/internal/eligible/:x` | `ConstanciesController.eligible`<br>CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY, ADMIN | `ConstanciesService.findEligible` | `activities`, `activity_registrations`, `activity_responsibles`, `internal_constancies` |
| `byActivity` | Constancies | `GET /constancies/internal/activity/:x` | `ConstanciesController.byActivity`<br>CAREER_DIRECTOR, ADMIN | `ConstanciesService.findByActivity` | `internal_constancies` |
| `create` |  | `POST /constancies/internal` | `ConstanciesController.create`<br>CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY | `ConstanciesService.create` | `activities`, `activity_registrations`, `internal_constancies`, `student_profiles` |
| `deliverInstitutionCertificates` | CertificadoInstitucional | `POST /constancies/internal/institution-certificates/:x` | `ConstanciesController.deliver`<br>CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY | `ConstanciesService.deliverInstitutionCertificates` | `academic_areas`, `activities`, `activity_gamification_rules`, `activity_registrations`, `activity_responsibles`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `audit_events`, `badges`, `gamification_criteria`, `internal_constancies`, `project_feedback`, `recommendations`, `stored_files`, `student_points`, `student_profiles` |
| `institutionStatus` | CertificadoInstitucional | `GET /constancies/internal/institution-certificates/:x/status` | `ConstanciesController.institutionStatus`<br>CAREER_DIRECTOR, ADMIN, TEACHER, SCIENTIFIC_SOCIETY | `ConstanciesService.estadoInstitucional` | `activities`, `activity_registrations`, `activity_responsibles`, `internal_constancies`, `stored_files` |
| `setGeneralFile` | CertificadoInstitucional | `PUT /constancies/internal/institution-certificates/:x/general-file` | `ConstanciesController.generalFile`<br>CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY | `ConstanciesService.setGeneralCertificateFile` | `academic_areas`, `activities`, `activity_gamification_rules`, `activity_registrations`, `activity_responsibles`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `audit_events`, `badges`, `gamification_criteria`, `internal_constancies`, `project_feedback`, `recommendations`, `stored_files`, `student_points`, `student_profiles` |
| `mine` | Evidences | `GET /constancies/internal/my` | `ConstanciesController.findMine`<br>STUDENT | `ConstanciesService.findMine` | `internal_constancies`, `stored_files`, `student_profiles` |

### `affinityService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` |  | `GET /affinity/me` | `AffinityController.getMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.getForProfile` | `affinity_results`, `student_profiles` |
| `recalculateMine` | Affinity | `POST /affinity/recalculate/me` | `AffinityController.recalculateMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.recalculate` | `academic_areas`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `external_certificate_areas`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `project_skills`, `projects`, `student_interests`, `student_profiles`, `validation_records` |
| `student` |  | `GET /affinity/student/:x` | `AffinityController.getStudent`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `TeacherScopeService.assertCanAccessProfile`<br>`AffinityEngineService.getForProfile` | `affinity_results`, `student_profiles`, `teacher_semester_access` |
| `summary` | Affinity | `GET /affinity/me/summary` | `AffinityController.summaryMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.getSummary` | `activity_registrations`, `activity_skills`, `affinity_results`, `affinity_snapshots`, `external_certificate_skills`, `external_certificates`, `project_members`, `project_skills`, `student_profiles`, `validation_records` |
| `breakdown` | Affinity | `GET /affinity/me/areas/:x/breakdown` | `AffinityController.breakdownMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.getBreakdown` | `academic_areas`, `activities`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_feedback`, `projects`, `student_profiles` |
| `history` | Affinity | `GET /affinity/me/history?limit=:x` | `AffinityController.historyMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.getHistory` | `affinity_snapshots`, `student_profiles` |
| `weights` | Affinity | `GET /affinity/weights` | `AffinityController.weights`<br>Cualquier rol con sesión | `AffinityEngineService.getWeights` | `affinity_weights` |
| `studentSummary` | Students | `GET /affinity/student/:x/summary` | `AffinityController.summaryStudent`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `TeacherScopeService.assertCanAccessProfile`<br>`AffinityEngineService.getSummary` | `activity_registrations`, `activity_skills`, `affinity_results`, `affinity_snapshots`, `external_certificate_skills`, `external_certificates`, `project_members`, `project_skills`, `student_profiles`, `teacher_semester_access`, `validation_records` |
| `studentBreakdown` | Students | `GET /affinity/student/:x/areas/:x/breakdown` | `AffinityController.breakdownStudent`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `TeacherScopeService.assertCanAccessProfile`<br>`AffinityEngineService.getBreakdown` | `academic_areas`, `activities`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_feedback`, `projects`, `student_profiles`, `teacher_semester_access` |

### `recommendationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | ParaTi | `GET /recommendations/me` | `RecommendationsController.getMine`<br>STUDENT | `RecommendationsService.getMine` | `academic_areas`, `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `external_certificate_skills`, `external_certificates`, `learning_resources`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `recommendations`, `skills`, `student_free_interests`, `student_interests`, `student_profiles`, `student_skill_interests`, `validation_records` |
| `detail` |  | `GET /recommendations/me/:x` | `RecommendationsController.getOne`<br>STUDENT | `RecommendationsService.getOne` | `activities`, `learning_resources`, `recommendations`, `student_profiles` |
| `decide` |  | `PATCH /recommendations/me/:x` | `RecommendationsController.decide`<br>STUDENT | `RecommendationsService.decide` | `academic_areas`, `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `audit_events`, `external_certificate_skills`, `external_certificates`, `learning_resources`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `recommendations`, `skills`, `student_free_interests`, `student_interests`, `student_profiles`, `student_skill_interests`, `validation_records` |
| `history` |  | `GET /recommendations/me/history?status=:x` | `RecommendationsController.history`<br>STUDENT | `RecommendationsService.history` | `recommendations`, `student_profiles` |
| `rules` |  | `GET /recommendations/rules` | `RecommendationsController.rules`<br>Cualquier rol con sesión | `RecommendationsService.getRules` |  |

### `reportService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `teacherOverview` | Panel, Reports | `GET /reports/teacher/overview` | `ReportsController.teacherOverview`<br>TEACHER, ADMIN | `ReportsService.teacherOverview` | `activity_registrations`, `projects`, `student_profiles`, `teacher_semester_access`, `team_needs` |
| `teacherTeamNeeds` | TeamNeeds | `GET /reports/teacher/team-needs` | `ReportsController.teacherTeamNeeds`<br>TEACHER | `ReportsService.teacherTeamNeeds` | `academic_areas`, `skills`, `student_profiles`, `teacher_semester_access`, `team_need_areas`, `team_need_skills`, `team_needs`, `users` |
| `teacherAffinity` | Reports | `GET /reports/teacher/affinity-summary` | `ReportsController.teacherAffinitySummary`<br>TEACHER, ADMIN | `ReportsService.teacherAffinitySummary` | `teacher_semester_access` |
| `teacherProjects` | Reports | `GET /reports/teacher/projects-summary` | `ReportsController.teacherProjectsSummary`<br>TEACHER, ADMIN | `ReportsService.teacherProjectsSummary` | `projects`, `student_profiles`, `teacher_semester_access` |
| `directorOverview` | Analytics | `GET /reports/director/overview` | `ReportsController.directorOverview`<br>CAREER_DIRECTOR, ADMIN | `ReportsService.directorOverview` | `academic_areas`, `activities`, `activity_registrations`, `project_member_skills`, `project_members`, `projects`, `skills`, `student_profiles` |
| `participationBySemester` | Analytics | `GET /reports/director/participation-by-semester` | `ReportsController.directorParticipationBySemester`<br>CAREER_DIRECTOR, ADMIN | `ReportsService.directorParticipationBySemester` |  |
| `directorProjects` | AffinityMap | `GET /reports/director/projects-summary` | `ReportsController.directorProjectsSummary`<br>CAREER_DIRECTOR, ADMIN | `ReportsService.directorProjectsSummary` | `projects` |
| `directorPending` |  | `GET /reports/director/pending` | `ReportsController.directorPending`<br>CAREER_DIRECTOR, ADMIN | `HomeOverviewService.directorPending` | `activities`, `external_certificates`, `internal_constancies`, `validation_records` |
| `adminOverview` |  | `GET /reports/admin/overview` | `ReportsController.adminOverview`<br>ADMIN | `HomeOverviewService.admin` | `activities`, `audit_events`, `import_batches`, `roles`, `users`, `validation_records` |
| `adminHome` | Home | `GET /reports/admin/home` | `ReportsController.adminHome`<br>ADMIN | `AdminHomeService.resumen` | `academic_areas`, `activities`, `activity_categories`, `audit_events`, `external_certificates`, `gamification_criteria`, `gamification_events`, `gamification_proposals`, `import_batches`, `learning_resources`, `projects`, `roles`, `skill_requests`, `skills`, `users`, `validation_records` |
| `adminHomeDetail` | Home | `GET /reports/admin/home/:x/:x` | `ReportsController.adminHomeDetail`<br>ADMIN | `AdminHomeService.detalle` | `academic_areas`, `activities`, `activity_categories`, `activity_registrations`, `audit_events`, `external_certificates`, `gamification_criteria`, `import_batches`, `internal_constancies`, `roles`, `skill_requests`, `skills`, `student_profiles`, `users`, `validation_records` |
| `directorHome` | Dashboard | `GET /reports/director/home` | `ReportsController.directorHome`<br>CAREER_DIRECTOR | `DirectorHomeService.resumen` | `activities`, `activity_registrations`, `affinity_results`, `approval_policies`, `external_certificates`, `gamification_events`, `gamification_proposals`, `learning_resources`, `projects`, `student_profiles`, `users`, `validation_records` |
| `directorHomeDetail` | Dashboard | `GET /reports/director/home/:x/:x` | `ReportsController.directorHomeDetail`<br>CAREER_DIRECTOR | `DirectorHomeService.detalle` | `activities`, `activity_registrations`, `affinity_results`, `approval_policies`, `projects`, `student_profiles`, `users` |

### `adminService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `listUsers` |  | `GET /users` | `UsersController.findAll`<br>ADMIN | `UsersService.findPage`<br>`UsersService.findAll` | `account_tokens`, `mail_jobs`, `teacher_semester_access`, `users` |
| `usersPage` | Users | `GET /users` | `UsersController.findAll`<br>ADMIN | `UsersService.findPage`<br>`UsersService.findAll` | `account_tokens`, `mail_jobs`, `teacher_semester_access`, `users` |
| `listUsersByRole` |  | `GET /users` | `UsersController.findAll`<br>ADMIN | `UsersService.findPage`<br>`UsersService.findAll` | `account_tokens`, `mail_jobs`, `teacher_semester_access`, `users` |
| `createUser` | Users | `POST /users` | `UsersController.create`<br>ADMIN | `UsersService.create` | `audit_events`, `mail_jobs`, `roles`, `student_profiles`, `teacher_semester_access`, `users` |
| `updateUser` | Users | `PATCH /users/:x` | `UsersController.update`<br>ADMIN | `UsersService.update` | `audit_events`, `roles`, `student_profiles`, `teacher_semester_access`, `users` |
| `setStatus` | Users | `PATCH /users/:x/status` | `UsersController.setStatus`<br>ADMIN | `UsersService.setStatus` | `account_tokens`, `audit_events`, `auth_sessions`, `users` |
| `setInstitutionalData` |  | `PATCH /profiles/:x/institutional-data` | `ProfilesController.setInstitutionalData`<br>ADMIN | `ProfilesService.setInstitutionalData` | `audit_events`, `student_interests`, `student_profiles`, `student_skill_interests`, `users` |
| `resendActivation` | Users | `POST /users/:x/resend-activation` | `UsersController.resendActivation`<br>ADMIN | `UsersService.resendActivation` | `account_tokens`, `audit_events`, `mail_jobs`, `users` |
| `deleteUser` |  | `DELETE /users/:x` | `UsersController.remove`<br>ADMIN | `UsersService.remove`<br>`UsersService.deactivate` | `audit_events`, `auth_sessions`, `student_profiles`, `users` |
| `roles` |  | `GET /roles` | `RolesController.findAll`<br>ADMIN | `RolesService.findAll` | `roles` |
| `getSemesters` |  | `GET /users/:x/semesters` | `UsersController.getSemesters`<br>ADMIN | `UsersService.getTeacherSemesters` | `teacher_semester_access` |
| `setSemesters` | Users | `PUT /users/:x/semesters` | `UsersController.setSemesters`<br>ADMIN | `UsersService.setTeacherSemesters` | `teacher_semester_access`, `users` |
| `createArea` | AreasSkills | `POST /academic-areas` | `CatalogsController.createArea`<br>ADMIN | `CatalogsService.createArea` | `academic_areas` |
| `analyzeAreaTags` | AreasSkills | `POST /academic-areas/tag-analysis` | `CatalogsController.analyzeTags`<br>ADMIN | `CatalogsService.analyzeTags` | `academic_areas`, `skills` |
| `updateArea` | AreasSkills | `PATCH /academic-areas/:x` | `CatalogsController.updateArea`<br>ADMIN | `CatalogsService.updateArea` | `academic_areas` |
| `createSkill` | AreasSkills | `POST /skills` | `CatalogsController.createSkill`<br>ADMIN | `CatalogsService.createSkill` | `academic_areas`, `audit_events`, `skill_area_relations`, `skills` |
| `classifySkill` | AreasSkills | `GET /skills/classify` | `CatalogsController.classifySkill`<br>ADMIN | `CatalogsService.classify` | `academic_areas`, `skill_area_relations`, `skills` |
| `createActivityCategory` | ActivityCategories | `POST /activity-categories` | `CatalogsController.createActivityCategory`<br>ADMIN | `CatalogsService.createActivityCategory` | `activity_categories` |
| `updateActivityCategory` | ActivityCategories | `PATCH /activity-categories/:x` | `CatalogsController.updateActivityCategory`<br>ADMIN | `CatalogsService.updateActivityCategory` | `activity_categories` |
| `activityCategoryUsage` | ActivityCategories | `GET /activity-categories/:x/usage` | `CatalogsController.activityCategoryUsage`<br>ADMIN | `CatalogsService.countActivitiesByCategory` | `activities` |
| `updateSkill` | AreasSkills | `PATCH /skills/:x` | `CatalogsController.updateSkill`<br>ADMIN | `CatalogsService.updateSkill` | `academic_areas`, `audit_events`, `skill_area_relations`, `skills` |
| `listCriteria` | Gamification | `GET /gamification-criteria` | `CatalogsController.findCriteria`<br>ADMIN, CAREER_DIRECTOR | `CatalogsService.findCriteria` | `gamification_criteria` |
| `createCriterion` | Gamification | `POST /gamification-criteria` | `CatalogsController.createCriterion`<br>ADMIN, CAREER_DIRECTOR | `CatalogsService.createCriterion` | `academic_areas`, `gamification_criteria` |
| `updateCriterion` | Gamification | `PATCH /gamification-criteria/:x` | `CatalogsController.updateCriterion`<br>ADMIN, CAREER_DIRECTOR | `CatalogsService.updateCriterion` | `academic_areas`, `gamification_criteria` |

### `aiService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `status` | AiAssist | `GET /ai/status` | `AiController.status`<br>Cualquier rol con sesión | `AiService.status` |  |
| `suggest` | AiAssist | `POST /ai/suggestions` | `AiController.suggest`<br>Cualquier rol con sesión | `AiService.suggest` | `academic_areas`, `activities`, `activity_registrations`, `affinity_snapshot_items`, `affinity_snapshots`, `ai_assistance_runs`, `audit_events`, `projects`, `recommendations`, `skills`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `accept` | AiAssist | `POST /ai/runs/:x/accept` | `AiController.accept`<br>Cualquier rol con sesión | `AiService.accept` | `ai_assistance_runs`, `audit_events` |

### `helpService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `get` | Help | `GET /help` | `HelpController.get`<br>Público | `ConfigService.get` |  |

### `auditService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `list` |  | `GET /audit/events` | `AuditController.list`<br>ADMIN | `AuditService.list` |  |
| `log` | Audit | `GET /audit/log` | `AuditController.log`<br>ADMIN | `AuditService.listHuman` | `audit_events` |
| `catalog` | Audit | `GET /audit/log/catalog` | `AuditController.catalogo`<br>ADMIN | `AuditService.catalogoHumano` |  |

### `notificationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | Notifications | `GET /notifications/me` | `NotificationsController.mine`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `NotificationsService.list` | `notifications` |
| `unreadCount` | NotificationBell | `GET /notifications/me/unread-count` | `NotificationsController.unread`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `NotificationsService.unreadCount` | `notifications` |
| `markRead` | Notifications | `PATCH /notifications/:x/read` | `NotificationsController.read`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `NotificationsService.markRead` | `notifications` |
| `markAllRead` | Notifications | `POST /notifications/me/read-all` | `NotificationsController.readAll`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `NotificationsService.markAllRead` | `notifications` |

### `libraryService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `list` | Library | `GET /library` | `LibraryController.listar`<br>Cualquier rol con sesión | `LibraryService.listar` | `academic_areas`, `learning_resource_areas`, `learning_resource_favorites`, `learning_resource_skills`, `learning_resources`, `skills`, `stored_files`, `student_interests`, `student_profiles`, `student_skill_interests`, `users` |
| `favorite` | Library | `PUT /library/:x/favorite` | `LibraryController.guardar`<br>STUDENT | `LibraryService.favorito` | `learning_resource_favorites`, `learning_resources`, `student_profiles` |
| `unfavorite` | Library | `DELETE /library/:x/favorite` | `LibraryController.quitar`<br>STUDENT | `LibraryService.favorito` | `learning_resource_favorites`, `learning_resources`, `student_profiles` |
| `publishers` | Library | `GET /library/publishers` | `LibraryController.publicadores`<br>Cualquier rol con sesión | `LibraryService.publicadores` | `learning_resources`, `student_profiles` |

_5 llamadas no se pudieron emparejar automáticamente con una ruta (rutas armadas en tiempo de ejecución); se pueden buscar por su ruta en la Parte 1._

## Aplicación móvil

### `authService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `login` |  | `POST /auth/login` | `AuthController.login`<br>Público | `AuthService.login` | `auth_sessions`, `users` |
| `me` |  | `GET /auth/me` | `AuthController.me`<br>Cualquier rol con sesión | `AuthService.me` | `users` |
| `logout` |  | `POST /auth/logout` | `AuthController.logout`<br>Público | `AuthService.logout` | `audit_events`, `auth_sessions` |

### `activationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `request` | LoginScreen | `POST /activation/request` | `ActivationController.requestActivation`<br>Público | `ActivationService.requestActivation` | `account_tokens`, `audit_events`, `mail_jobs`, `users` |
| `activate` | LoginScreen | `POST /activation/activate` | `ActivationController.activate`<br>Público | `ActivationService.activate` | `account_tokens`, `audit_events`, `users` |
| `forgotPassword` | LoginScreen | `POST /activation/forgot-password` | `ActivationController.forgotPassword`<br>Público | `ActivationService.requestPasswordReset` | `account_tokens`, `audit_events`, `mail_jobs`, `users` |
| `resetPassword` | LoginScreen | `POST /activation/reset-password` | `ActivationController.resetPassword`<br>Público | `ActivationService.resetPassword` | `account_tokens`, `audit_events`, `auth_sessions`, `users` |

### `catalogService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `areas` | ActivitiesScreen, EvidencesScreen, InterestsScreen, ProfileScreen, ProjectDetailScreen, ProjectsScreen, WelcomeScreen | `GET /academic-areas` | `CatalogsController.findAreas`<br>Cualquier rol con sesión | `CatalogsService.findAreas` | `academic_areas` |
| `skills` | ProjectDetailScreen, ProjectsScreen, SkillsScreen | `GET /skills` | `CatalogsController.findSkills`<br>Cualquier rol con sesión | `CatalogsService.findSkills` | `skill_area_relations`, `skills` |
| `activityCategories` | ActivitiesScreen | `GET /activity-categories` | `CatalogsController.findActivityCategories`<br>Cualquier rol con sesión | `CatalogsService.findActivityCategories` | `activity_categories` |

### `profileService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `getMine` | ProfileScreen, WelcomeScreen | `GET /profiles/me` | `ProfilesController.getMyProfile`<br>STUDENT | `ProfilesService.getOwnProfile` | `student_profiles` |
| `create` | ProfileScreen | `POST /profiles/me` | `ProfilesController.createMyProfile`<br>STUDENT | `ProfilesService.createMyProfile` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `badges`, `gamification_criteria`, `project_feedback`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests`, `users` |
| `update` | ProfileScreen, WelcomeScreen | `PATCH /profiles/me` | `ProfilesController.updateMyProfile`<br>STUDENT | `ProfilesService.updateMyProfile` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `badges`, `gamification_criteria`, `project_feedback`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `summary` | HomeScreen, SkillsScreen, WelcomeScreen | `GET /profiles/me/summary` | `ProfilesController.getMySummary`<br>STUDENT | `ProfilesService.getSummary` | `academic_areas`, `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `external_certificate_skills`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_free_interests`, `student_interests`, `student_profiles`, `validation_records` |
| `allowedView` |  | `GET /profiles/:x/allowed` | `ProfilesController.getAllowedView`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `ProfilesService.getAllowedView` | `academic_areas`, `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `external_certificate_skills`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_free_interests`, `student_interests`, `student_profiles`, `teacher_semester_access`, `validation_records` |
| `listStudents` |  | `GET /profiles/students` | `ProfilesController.listStudents`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `ProfilesService.listStudents` | `teacher_semester_access` |
| `searchPeers` | ProjectDetailScreen | `GET /profiles/peers` | `ProfilesController.searchPeers`<br>STUDENT | `ProfilesService.searchPeers` |  |
| `setPreferredAreas` | InterestsScreen, WelcomeScreen | `PUT /profiles/me/preferred-areas` | `ProfilesController.replacePreferredAreas`<br>STUDENT | `ProfilesService.replaceInterests` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `freeInterests` |  | `GET /profiles/me/free-interests` | `ProfilesController.listFreeInterests`<br>STUDENT | `ProfilesService.listFreeInterests` | `student_free_interests`, `student_profiles` |
| `addFreeInterest` |  | `POST /profiles/me/free-interests` | `ProfilesController.addFreeInterest`<br>STUDENT | `ProfilesService.addFreeInterest` | `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_free_interests`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `updateFreeInterest` |  | `PATCH /profiles/me/free-interests/:x` | `ProfilesController.updateFreeInterest`<br>STUDENT | `ProfilesService.updateFreeInterest` | `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_free_interests`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `removeFreeInterest` |  | `DELETE /profiles/me/free-interests/:x` | `ProfilesController.removeFreeInterest`<br>STUDENT | `ProfilesService.removeFreeInterest` | `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `recommendations`, `student_free_interests`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests` |
| `skillInterests` | SkillsScreen | `GET /profiles/me/skill-interests` | `ProfilesController.getSkillInterests`<br>STUDENT | `ProfilesService.getSkillInterests` | `student_profiles` |
| `replaceSkillInterests` | SkillsScreen | `PUT /profiles/me/skill-interests` | `ProfilesController.replaceSkillInterests`<br>STUDENT | `ProfilesService.replaceSkillInterests` | `skills`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `confirmInstitutional` | WelcomeScreen | `POST /profiles/me/onboarding/institutional-confirmation` | `ProfilesController.confirmInstitutional`<br>STUDENT | `ProfilesService.confirmInstitutionalData` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `onboarding_runs`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `student_skill_interests`, `users` |
| `onboardingPrivacy` | WelcomeScreen | `POST /profiles/me/onboarding/privacy` | `ProfilesController.onboardingPrivacy`<br>STUDENT | `ProfilesService.saveOnboardingPrivacy` | `audit_events`, `onboarding_runs`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `onboarding` | WelcomeScreen | `GET /profiles/me/onboarding` | `ProfilesController.onboardingState`<br>STUDENT | `ProfilesService.onboardingState` | `onboarding_runs`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `saveOnboardingStep` | WelcomeScreen | `PATCH /profiles/me/onboarding` | `ProfilesController.saveOnboardingStep`<br>STUDENT | `ProfilesService.saveOnboardingStep` | `onboarding_runs`, `student_interests`, `student_profiles`, `student_skill_interests` |
| `completeOnboarding` | WelcomeScreen | `POST /profiles/me/onboarding/complete` | `ProfilesController.completeOnboarding`<br>STUDENT | `ProfilesService.completeOnboarding` | `onboarding_runs`, `student_interests`, `student_profiles`, `student_skill_interests` |

### `activityService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `list` |  | `GET /activities` | `ActivitiesController.findAll`<br>Cualquier rol con sesión | `ActivitiesService.findPage`<br>`ActivitiesService.findAll` | `activities`, `activity_areas`, `activity_contacts`, `activity_images`, `activity_registrations`, `activity_responsibles`, `stored_files`, `student_profiles`, `teacher_semester_access`, `users` |
| `page` | ActivitiesScreen | `GET /activities` | `ActivitiesController.findAll`<br>Cualquier rol con sesión | `ActivitiesService.findPage`<br>`ActivitiesService.findAll` | `activities`, `activity_areas`, `activity_contacts`, `activity_images`, `activity_registrations`, `activity_responsibles`, `stored_files`, `student_profiles`, `teacher_semester_access`, `users` |
| `get` | ActivitiesScreen | `GET /activities/:x` | `ActivitiesController.findOne`<br>Cualquier rol con sesión | `ActivitiesService.findOneForStudent`<br>`ActivitiesService.findOneForStaff` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `stored_files`, `student_profiles`, `teacher_semester_access`, `users` |
| `myRegistrations` | ActivityTabs, MyActivitiesScreen | `GET /activities/my-registrations` | `ActivitiesController.myRegistrations`<br>STUDENT | `ActivitiesService.findMyRegistrations` | `activity_registrations`, `student_profiles` |
| `favorite` | ActivitiesScreen, ActivityTabs | `PUT /activities/:x/favorite` | `ActivitiesController.marcarFavorita`<br>Cualquier rol con sesión | `ActivitiesService.setFavorite` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `stored_files`, `teacher_semester_access`, `users` |
| `unfavorite` | ActivitiesScreen, ActivityTabs | `DELETE /activities/:x/favorite` | `ActivitiesController.quitarFavorita`<br>Cualquier rol con sesión | `ActivitiesService.setFavorite` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_responsibles`, `stored_files`, `teacher_semester_access`, `users` |
| `register` | ActivitiesScreen | `POST /activities/:x/register` | `ActivitiesController.register`<br>STUDENT | `ActivitiesService.register` | `activities`, `activity_contacts`, `activity_gamification_rules`, `activity_images`, `activity_registrations`, `activity_responsibles`, `audit_events`, `stored_files`, `student_profiles`, `teacher_semester_access` |
| `cancelRegistration` | ActivitiesScreen | `POST /activities/:x/cancel-registration` | `ActivitiesController.cancelRegistration`<br>STUDENT | `ActivitiesService.cancelRegistration` | `activities`, `activity_registrations`, `student_profiles` |

### `libraryService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `list` | LibraryScreen | `GET /library` | `LibraryController.listar`<br>Cualquier rol con sesión | `LibraryService.listar` | `academic_areas`, `learning_resource_areas`, `learning_resource_favorites`, `learning_resource_skills`, `learning_resources`, `skills`, `stored_files`, `student_interests`, `student_profiles`, `student_skill_interests`, `users` |
| `favorite` | LibraryScreen | `PUT /library/:x/favorite` | `LibraryController.guardar`<br>STUDENT | `LibraryService.favorito` | `learning_resource_favorites`, `learning_resources`, `student_profiles` |
| `unfavorite` | LibraryScreen | `DELETE /library/:x/favorite` | `LibraryController.quitar`<br>STUDENT | `LibraryService.favorito` | `learning_resource_favorites`, `learning_resources`, `student_profiles` |

### `projectService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | ProjectsScreen | `GET /projects/my` | `ProjectsController.findMine`<br>STUDENT | `ProjectsService.findMine` | `project_members`, `projects`, `student_profiles` |
| `get` | ProjectDetailScreen | `GET /projects/:x` | `ProjectsController.findOne`<br>STUDENT, TEACHER, ADMIN | `ProjectsService.findOneForUser` | `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `create` | ProjectsScreen | `POST /projects` | `ProjectsController.create`<br>STUDENT | `ProjectsService.create`<br>`ProjectMembersService.inviteTeam` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `gamification_criteria`, `github_api_cache`, `project_areas`, `project_events`, `project_evidences`, `project_feedback`, `project_invitations`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `skills`, `student_points`, `student_profiles`, `team_members`, `teams` |
| `update` | ProjectDetailScreen | `PATCH /projects/:x` | `ProjectsController.update`<br>STUDENT, ADMIN | `ProjectsService.update` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `audit_events`, `badges`, `gamification_criteria`, `github_api_cache`, `project_areas`, `project_events`, `project_evidences`, `project_feedback`, `project_invitations`, `project_link_checks`, `project_member_skills`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `skills`, `student_points`, `student_profiles`, `team_members`, `teams` |
| `readiness` | ProjectDetailScreen | `GET /projects/:x/readiness` | `ProjectsController.readiness`<br>STUDENT, ADMIN | `ProjectsService.readinessForUser` | `project_areas`, `project_evidences`, `project_invitations`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects` |
| `members` | ProjectDetailScreen | `GET /projects/:x/members` | `ProjectsController.listMembers`<br>STUDENT, TEACHER, ADMIN | `ProjectsService.findOneForUser`<br>`ProjectMembersService.listMembers` | `project_members`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `removeMember` | ProjectDetailScreen | `DELETE /projects/:x/members/:x` | `ProjectsController.removeMember`<br>STUDENT, ADMIN | `ProjectMembersService.removeMember` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_events`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `student_interests`, `student_points`, `student_profiles`, `team_members`, `teams` |
| `membersDetailed` | ProjectDetailScreen | `GET /projects/:x/members/detailed` | `ProjectsController.listMembersDetailed`<br>STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `ProjectsService.listMembersDetailed` | `project_members`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `confirmMyContribution` | ProjectDetailScreen | `PUT /projects/:x/my-contribution` | `ProjectsController.confirmMyContribution`<br>STUDENT | `ProjectsService.confirmMyContribution` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_events`, `project_evidences`, `project_feedback`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `recommendations`, `skills`, `student_interests`, `student_points`, `student_profiles` |
| `checks` |  | `GET /projects/:x/checks` | `ProjectsController.externalChecks`<br>STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `ProjectsService.externalChecks` | `project_link_checks`, `project_repository_checks`, `project_skills`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |
| `timeline` |  | `GET /projects/:x/timeline` | `ProjectsController.timeline`<br>STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `ProjectsService.timeline` | `project_events`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |

### `projectInvitationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `ofProject` | ProjectDetailScreen | `GET /projects/:x/invitations` | `ProjectsController.listInvitations`<br>STUDENT, ADMIN | `ProjectMembersService.listProjectInvitations` | `project_invitations`, `projects` |
| `invite` | ProjectDetailScreen | `POST /projects/:x/invitations` | `ProjectsController.invite`<br>STUDENT, ADMIN | `ProjectMembersService.invite` | `audit_events`, `project_events`, `project_invitations`, `project_members`, `projects`, `student_profiles` |
| `cancel` | ProjectDetailScreen | `PATCH /projects/:x/invitations/:x/cancel` | `ProjectsController.cancelInvitation`<br>STUDENT, ADMIN | `ProjectMembersService.cancelInvitation` | `project_invitations`, `projects` |
| `mine` | ProjectsScreen | `GET /projects/invitations/mine` | `ProjectsController.myInvitations`<br>STUDENT | `ProjectMembersService.listMyInvitations` | `project_invitations`, `student_profiles` |
| `respond` | ProjectsScreen | `PATCH /projects/invitations/:x` | `ProjectsController.respondInvitation`<br>STUDENT | `ProjectMembersService.respond` | `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `gamification_criteria`, `project_events`, `project_evidences`, `project_feedback`, `project_invitations`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `student_points`, `student_profiles` |

### `projectFeedbackService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `list` | ProjectDetailScreen | `GET /projects/:x/feedback` | `ProjectFeedbackController.list`<br>STUDENT, TEACHER, ADMIN | `ProjectFeedbackService.listForProject` | `project_feedback`, `projects`, `student_profiles`, `teacher_semester_access`, `team_members`, `teams` |

### `BACKING_TIER_LABEL`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `declared` |  | _(sin llamada HTTP directa)_ | | | |
| `supported` |  | _(sin llamada HTTP directa)_ | | | |
| `corroborated` |  | _(sin llamada HTTP directa)_ | | | |
| `flagged` |  | _(sin llamada HTTP directa)_ | | | |

### `BACKING_TIER_HELP`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `declared` |  | _(sin llamada HTTP directa)_ | | | |
| `supported` |  | _(sin llamada HTTP directa)_ | | | |
| `corroborated` |  | _(sin llamada HTTP directa)_ | | | |
| `flagged` |  | _(sin llamada HTTP directa)_ | | | |

### `uploadService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `upload` | EvidencesScreen | `POST /uploads` | `UploadsController.upload`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `UploadsService.store` | `audit_events`, `stored_files` |
| `fileUrl` |  | _(sin llamada HTTP directa)_ | | | |

### `validationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `forResource` |  | `GET /validation/:x/:x` | `ValidationController.forResource`<br>STUDENT, ADMIN | `ValidationService.findForOrFail`<br>`Repository<ExternalCertificate>.findOne`<br>`ValidationService.puedeRecomprobar`<br>`ValidationService.validationStatusView`<br>`ValidationService.canRequestManualReview` | `validation_records` |

### `evidenceService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `create` | ProjectDetailScreen | `POST /evidences` | `EvidencesController.create`<br>STUDENT, ADMIN | `EvidencesService.create` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `stored_files`, `student_interests`, `student_points`, `student_profiles`, `validation_records` |
| `mine` | EvidencesScreen | `GET /evidences/my` | `EvidencesController.findMine`<br>STUDENT, ADMIN | `EvidencesService.findMine` | `project_evidences`, `student_profiles` |
| `remove` | EvidencesScreen | `DELETE /evidences/:x` | `EvidencesController.remove`<br>STUDENT, ADMIN | `EvidencesService.remove` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `stored_files`, `student_interests`, `student_points`, `student_profiles` |
| `add` |  | `POST /projects/:x/evidences` | `ProjectsController.addEvidence`<br>STUDENT, ADMIN | `ProjectsService.addEvidence` | `activity_gamification_rules`, `activity_registrations`, `audit_events`, `badges`, `external_certificates`, `gamification_criteria`, `project_events`, `project_evidences`, `project_feedback`, `project_link_checks`, `project_members`, `project_repository_checks`, `project_skills`, `projects`, `recommendations`, `stored_files`, `student_points`, `student_profiles`, `validation_records` |

### `certificateService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | EvidencesScreen | `GET /certificates/external/my` | `CertificatesController.findMine`<br>STUDENT | `CertificatesService.findMine` | `external_certificates`, `student_profiles` |
| `create` | EvidencesScreen | `POST /certificates/external` | `CertificatesController.create`<br>STUDENT | `CertificatesService.create` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `audit_events`, `badges`, `external_certificate_areas`, `external_certificate_skills`, `external_certificates`, `external_opportunity_validation_references`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `skills`, `stored_files`, `student_interests`, `student_points`, `student_profiles`, `validation_records` |
| `remove` | EvidencesScreen | `DELETE /certificates/external/:x` | `CertificatesController.remove`<br>STUDENT | `CertificatesService.remove` | `academic_areas`, `activity_gamification_rules`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `badges`, `external_certificate_areas`, `external_certificates`, `gamification_criteria`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `projects`, `recommendations`, `stored_files`, `student_interests`, `student_points`, `student_profiles` |
| `eligibleOpportunities` | EvidencesScreen | `GET /certificates/external/eligible-opportunities` | `CertificatesController.eligibleOpportunities`<br>STUDENT | `CertificatesService.eligibleOpportunities` | `external_certificates`, `external_opportunity_validation_references`, `student_profiles` |

### `constancyService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | EvidencesScreen | `GET /constancies/internal/my` | `ConstanciesController.findMine`<br>STUDENT | `ConstanciesService.findMine` | `internal_constancies`, `stored_files`, `student_profiles` |

### `collaborationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `myChannels` | CollaborationScreen | `GET /profiles/me/contact-channels` | `CollaborationController.myChannels`<br>STUDENT | `ContactsService.myChannels` | `student_contact_channels` |
| `saveChannels` | CollaborationScreen | `PUT /profiles/me/contact-channels` | `CollaborationController.saveChannels`<br>STUDENT | `ContactsService.saveChannels` | `student_contact_channels` |
| `myPublicLink` | CollaborationScreen | `GET /profiles/me/public-link` | `CollaborationController.myPublicLink`<br>STUDENT | `PublicProfileService.myLink` | `student_profiles` |
| `rotatePublicLink` | CollaborationScreen | `POST /profiles/me/public-link/rotate` | `CollaborationController.rotateSlug`<br>STUDENT | `PublicProfileService.rotateSlug` | `student_profiles` |
| `requestContact` | CollaborationScreen | `POST /contacts/requests` | `CollaborationController.requestContact`<br>STUDENT | `ContactsService.request` | `contact_requests`, `contacts`, `student_profiles` |
| `publicProfile` | CollaborationScreen | `GET /public/profiles/:x` | `CollaborationController.publicProfile`<br>Público | `PublicProfileService.findBySlug` | `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `affinity_snapshots`, `external_certificate_skills`, `external_certificates`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `skills`, `student_contact_channels`, `student_profiles`, `validation_records` |
| `searchPeople` | CollaborationScreen | `GET /contacts/search` | `CollaborationController.searchContacts`<br>STUDENT | `ContactsService.search` | `contact_requests`, `contacts`, `student_profiles` |
| `receivedRequests` | CollaborationScreen | `GET /contacts/requests/received` | `CollaborationController.receivedRequests`<br>STUDENT | `ContactsService.received` | `contact_requests` |
| `decideContactRequest` | CollaborationScreen | `PATCH /contacts/requests/:x` | `CollaborationController.decideRequest`<br>STUDENT | `ContactsService.decide` | `audit_events`, `contact_requests`, `student_profiles` |
| `contacts` | CollaborationScreen | `GET /contacts` | `CollaborationController.listContacts`<br>STUDENT | `ContactsService.list` | `contact_notes`, `contacts`, `student_contact_channels` |
| `myTeamInvitations` | CollaborationScreen | `GET /teams/invitations/mine` | `CollaborationController.myInvitations`<br>STUDENT | `TeamsService.myInvitations` | `team_invitations` |
| `decideTeamInvitation` | CollaborationScreen | `PATCH /teams/invitations/:x` | `CollaborationController.decideInvitation`<br>STUDENT | `TeamsService.decideInvitation` | `audit_events`, `student_profiles`, `team_invitations`, `team_members`, `team_needs` |
| `openNeeds` | TeamNeedsSection | `GET /team-needs` | `CollaborationController.openNeeds`<br>STUDENT | `TeamsService.openNeeds` | `student_profiles`, `team_applications`, `team_needs`, `teams` |
| `applyToNeed` | TeamNeedsSection | `POST /team-needs/:x/applications` | `CollaborationController.apply`<br>STUDENT | `TeamApplicationsService.apply` | `audit_events`, `student_profiles`, `team_applications`, `team_members`, `team_needs`, `teams` |
| `myApplications` | TeamNeedsSection | `GET /team-applications/mine` | `CollaborationController.myApplications`<br>STUDENT | `TeamApplicationsService.mine` | `team_applications` |
| `withdrawApplication` | TeamNeedsSection | `DELETE /team-applications/:x` | `CollaborationController.withdrawApplication`<br>STUDENT | `TeamApplicationsService.withdraw` | `team_applications` |

### `notificationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | NotificationsScreen | `GET /notifications/me` | `NotificationsController.mine`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `NotificationsService.list` | `notifications` |
| `unreadCount` |  | `GET /notifications/me/unread-count` | `NotificationsController.unread`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `NotificationsService.unreadCount` | `notifications` |
| `markRead` | NotificationsScreen | `PATCH /notifications/:x/read` | `NotificationsController.read`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `NotificationsService.markRead` | `notifications` |
| `markAllRead` | NotificationsScreen | `POST /notifications/me/read-all` | `NotificationsController.readAll`<br>STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `NotificationsService.markAllRead` | `notifications` |

### `trajectoryService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `history` | TrajectoryScreen | `GET /trajectory/me` | `GamificationController.history`<br>STUDENT | `TrajectorySummaryService.history` | `activity_registrations`, `affinity_results`, `external_certificates`, `internal_constancies`, `project_feedback`, `project_members`, `projects`, `student_profiles`, `team_members`, `validation_records` |

### `gamificationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `myProgress` | ProgressScreen | `GET /gamification/me` | `GamificationController.myProgress`<br>STUDENT | `GamificationService.summary` | `activity_gamification_rules`, `activity_registrations`, `badges`, `gamification_criteria`, `gamification_events`, `student_badges`, `student_points`, `student_profiles` |
| `wallet` | ProgressScreen | `GET /gamification/me/wallet` | `GamificationExtrasController.wallet`<br>STUDENT | `GamificationExtrasService.balance`<br>`GamificationExtrasService.periods`<br>`GamificationExtrasService.myRedemptions` | `reward_redemptions`, `student_points` |

### `affinityService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` |  | `GET /affinity/me` | `AffinityController.getMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.getForProfile` | `affinity_results`, `student_profiles` |
| `recalculateMine` | AffinityScreen | `POST /affinity/recalculate/me` | `AffinityController.recalculateMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.recalculate` | `academic_areas`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `affinity_snapshots`, `affinity_weights`, `external_certificate_areas`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_feedback`, `project_members`, `project_skills`, `projects`, `student_interests`, `student_profiles`, `validation_records` |
| `student` |  | `GET /affinity/student/:x` | `AffinityController.getStudent`<br>TEACHER, CAREER_DIRECTOR, ADMIN | `TeacherScopeService.assertCanAccessProfile`<br>`AffinityEngineService.getForProfile` | `affinity_results`, `student_profiles`, `teacher_semester_access` |
| `summary` | AffinityScreen | `GET /affinity/me/summary` | `AffinityController.summaryMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.getSummary` | `activity_registrations`, `activity_skills`, `affinity_results`, `affinity_snapshots`, `external_certificate_skills`, `external_certificates`, `project_members`, `project_skills`, `student_profiles`, `validation_records` |
| `breakdown` | AffinityScreen | `GET /affinity/me/areas/:x/breakdown` | `AffinityController.breakdownMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.getBreakdown` | `academic_areas`, `activities`, `activity_registrations`, `affinity_contributions`, `affinity_results`, `external_certificates`, `internal_constancies`, `project_evidences`, `project_feedback`, `projects`, `student_profiles` |
| `history` | AffinityScreen | `GET /affinity/me/history?limit=:x` | `AffinityController.historyMine`<br>STUDENT | `AffinityEngineService.resolveProfileIdByUser`<br>`AffinityEngineService.getHistory` | `affinity_snapshots`, `student_profiles` |
| `weights` | AffinityScreen | `GET /affinity/weights` | `AffinityController.weights`<br>Cualquier rol con sesión | `AffinityEngineService.getWeights` | `affinity_weights` |

### `recommendationService`

| Función | Usada en | Endpoint | Controlador | Servicio | Tablas |
|---|---|---|---|---|---|
| `mine` | ActivityTabs | `GET /recommendations/me` | `RecommendationsController.getMine`<br>STUDENT | `RecommendationsService.getMine` | `academic_areas`, `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `external_certificate_skills`, `external_certificates`, `learning_resources`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `recommendations`, `skills`, `student_free_interests`, `student_interests`, `student_profiles`, `student_skill_interests`, `validation_records` |
| `detail` |  | `GET /recommendations/me/:x` | `RecommendationsController.getOne`<br>STUDENT | `RecommendationsService.getOne` | `activities`, `learning_resources`, `recommendations`, `student_profiles` |
| `decide` |  | `PATCH /recommendations/me/:x` | `RecommendationsController.decide`<br>STUDENT | `RecommendationsService.decide` | `academic_areas`, `activities`, `activity_registrations`, `activity_skills`, `affinity_results`, `audit_events`, `external_certificate_skills`, `external_certificates`, `learning_resources`, `project_member_skills`, `project_members`, `project_skills`, `projects`, `recommendations`, `skills`, `student_free_interests`, `student_interests`, `student_profiles`, `student_skill_interests`, `validation_records` |
| `history` |  | `GET /recommendations/me/history?status=:x` | `RecommendationsController.history`<br>STUDENT | `RecommendationsService.history` | `recommendations`, `student_profiles` |
| `rules` |  | `GET /recommendations/rules` | `RecommendationsController.rules`<br>Cualquier rol con sesión | `RecommendationsService.getRules` |  |

