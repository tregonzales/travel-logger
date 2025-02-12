SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

-- Dumped from database version 15.8
-- Dumped by pg_dump version 15.8

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."audit_log_entries" ("instance_id", "id", "payload", "created_at", "ip_address") VALUES
	('00000000-0000-0000-0000-000000000000', '89117834-d4f2-45cf-84f7-451461c817d2', '{"action":"user_confirmation_requested","actor_id":"ce331ca6-362e-40fa-b1f7-041379e28b49","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"user","traits":{"provider":"email"}}', '2025-02-11 19:52:51.255363+00', ''),
	('00000000-0000-0000-0000-000000000000', 'edee7d09-459d-48c2-807d-6787312d6353', '{"action":"user_signedup","actor_id":"ce331ca6-362e-40fa-b1f7-041379e28b49","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"team"}', '2025-02-11 19:55:08.089113+00', ''),
	('00000000-0000-0000-0000-000000000000', '78d1416e-5afb-4c19-bbeb-56c6716f2fc6', '{"action":"user_deleted","actor_id":"00000000-0000-0000-0000-000000000000","actor_username":"service_role","actor_via_sso":false,"log_type":"team","traits":{"user_email":"test1@email.com","user_id":"ce331ca6-362e-40fa-b1f7-041379e28b49","user_phone":""}}', '2025-02-11 19:55:35.366416+00', ''),
	('00000000-0000-0000-0000-000000000000', 'c4a21ccb-2a7c-47bf-8d69-9c39fc1abd57', '{"action":"user_signedup","actor_id":"00000000-0000-0000-0000-000000000000","actor_username":"service_role","actor_via_sso":false,"log_type":"team","traits":{"user_email":"test1@email.com","user_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","user_phone":""}}', '2025-02-11 19:55:45.666331+00', ''),
	('00000000-0000-0000-0000-000000000000', 'd4f53c54-61eb-436a-8663-75362b6875be', '{"action":"login","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"account","traits":{"provider":"email"}}', '2025-02-11 19:55:51.328222+00', ''),
	('00000000-0000-0000-0000-000000000000', '570055fe-c944-426b-8e02-1d09096a39e6', '{"action":"token_refreshed","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"token"}', '2025-02-11 21:08:35.06483+00', ''),
	('00000000-0000-0000-0000-000000000000', '7c66dc4b-1827-4574-beb9-44cb5bc15355', '{"action":"token_revoked","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"token"}', '2025-02-11 21:08:35.0666+00', ''),
	('00000000-0000-0000-0000-000000000000', '0fe3de25-2d7b-4052-8db3-967ffb28a347', '{"action":"token_refreshed","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"token"}', '2025-02-11 22:11:41.939171+00', ''),
	('00000000-0000-0000-0000-000000000000', '4a0529d1-56bd-4c65-9c93-80e367e3846f', '{"action":"token_revoked","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"token"}', '2025-02-11 22:11:41.939647+00', ''),
	('00000000-0000-0000-0000-000000000000', 'ad9d93f4-f531-427e-91e4-b562f5d88f09', '{"action":"logout","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"account"}', '2025-02-11 22:17:56.657273+00', ''),
	('00000000-0000-0000-0000-000000000000', 'eb87b578-16c6-4ccb-96fe-10e8c9415def', '{"action":"login","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"account","traits":{"provider":"email"}}', '2025-02-11 22:18:12.265202+00', ''),
	('00000000-0000-0000-0000-000000000000', '4e0171e0-645a-4953-b9bc-4212255d454a', '{"action":"login","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"account","traits":{"provider":"email"}}', '2025-02-11 22:19:53.641331+00', ''),
	('00000000-0000-0000-0000-000000000000', 'a7ee0594-5e17-4943-a479-3f0fcb6aabab', '{"action":"login","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"account","traits":{"provider":"email"}}', '2025-02-11 22:44:40.271637+00', ''),
	('00000000-0000-0000-0000-000000000000', 'd73b7b5e-5d33-4185-bb25-53cdef14bf09', '{"action":"token_refreshed","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"token"}', '2025-02-12 09:04:13.871099+00', ''),
	('00000000-0000-0000-0000-000000000000', '821d8f9a-ada5-4e5d-b28d-b928bd552e15', '{"action":"token_revoked","actor_id":"cda878df-f6c7-4843-ad7c-14ace3d77c9d","actor_username":"test1@email.com","actor_via_sso":false,"log_type":"token"}', '2025-02-12 09:04:13.872076+00', '');


--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."users" ("instance_id", "id", "aud", "role", "email", "encrypted_password", "email_confirmed_at", "invited_at", "confirmation_token", "confirmation_sent_at", "recovery_token", "recovery_sent_at", "email_change_token_new", "email_change", "email_change_sent_at", "last_sign_in_at", "raw_app_meta_data", "raw_user_meta_data", "is_super_admin", "created_at", "updated_at", "phone", "phone_confirmed_at", "phone_change", "phone_change_token", "phone_change_sent_at", "email_change_token_current", "email_change_confirm_status", "banned_until", "reauthentication_token", "reauthentication_sent_at", "is_sso_user", "deleted_at", "is_anonymous") VALUES
	('00000000-0000-0000-0000-000000000000', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', 'authenticated', 'authenticated', 'test1@email.com', '$2a$10$TOJsKsKmmvt7sakkZAn29eLubc3St8vqalWyUFbgIOws0H12eabS2', '2025-02-11 19:55:45.666953+00', NULL, '', NULL, '', NULL, '', '', NULL, '2025-02-11 22:44:40.272051+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-02-11 19:55:45.665115+00', '2025-02-12 09:04:13.873959+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false);


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."identities" ("provider_id", "user_id", "identity_data", "provider", "last_sign_in_at", "created_at", "updated_at", "id") VALUES
	('cda878df-f6c7-4843-ad7c-14ace3d77c9d', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '{"sub": "cda878df-f6c7-4843-ad7c-14ace3d77c9d", "email": "test1@email.com", "email_verified": false, "phone_verified": false}', 'email', '2025-02-11 19:55:45.665768+00', '2025-02-11 19:55:45.66579+00', '2025-02-11 19:55:45.66579+00', '80609b01-0333-409f-a9bf-53381b17f277');


--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."sessions" ("id", "user_id", "created_at", "updated_at", "factor_id", "aal", "not_after", "refreshed_at", "user_agent", "ip", "tag") VALUES
	('293f73aa-3e6c-48c2-a81a-2df52ca8db24', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '2025-02-11 22:18:12.265643+00', '2025-02-11 22:18:12.265643+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36', '192.168.65.1', NULL),
	('c5179f31-6c2d-466c-b431-7b4a706f40a1', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '2025-02-11 22:19:53.642018+00', '2025-02-11 22:19:53.642018+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36', '192.168.65.1', NULL),
	('ec0c6383-4742-4d2d-943b-6d4d45f24626', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '2025-02-11 22:44:40.272083+00', '2025-02-12 09:04:13.874654+00', NULL, 'aal1', NULL, '2025-02-12 09:04:13.874623', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36', '192.168.65.1', NULL);


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."mfa_amr_claims" ("session_id", "created_at", "updated_at", "authentication_method", "id") VALUES
	('293f73aa-3e6c-48c2-a81a-2df52ca8db24', '2025-02-11 22:18:12.266842+00', '2025-02-11 22:18:12.266842+00', 'password', 'f950d92b-7356-4c30-946d-4871c809e0be'),
	('c5179f31-6c2d-466c-b431-7b4a706f40a1', '2025-02-11 22:19:53.643822+00', '2025-02-11 22:19:53.643822+00', 'password', '77e4de32-9e03-4a58-9927-8fab0e09a065'),
	('ec0c6383-4742-4d2d-943b-6d4d45f24626', '2025-02-11 22:44:40.273236+00', '2025-02-11 22:44:40.273236+00', 'password', 'bc248fba-8dc4-4f1f-8de2-26990969db10');


--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."refresh_tokens" ("instance_id", "id", "token", "user_id", "revoked", "created_at", "updated_at", "parent", "session_id") VALUES
	('00000000-0000-0000-0000-000000000000', 5, '_oNxqIpwCEoYs89PMYMdXg', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', false, '2025-02-11 22:18:12.266241+00', '2025-02-11 22:18:12.266241+00', NULL, '293f73aa-3e6c-48c2-a81a-2df52ca8db24'),
	('00000000-0000-0000-0000-000000000000', 38, '5ZyDEfCIJfs981iWUkY28w', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', false, '2025-02-11 22:19:53.642724+00', '2025-02-11 22:19:53.642724+00', NULL, 'c5179f31-6c2d-466c-b431-7b4a706f40a1'),
	('00000000-0000-0000-0000-000000000000', 39, 'CpAA2Av98ldsUBs-02tcvw', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', true, '2025-02-11 22:44:40.272469+00', '2025-02-12 09:04:13.872446+00', NULL, 'ec0c6383-4742-4d2d-943b-6d4d45f24626'),
	('00000000-0000-0000-0000-000000000000', 40, 'rR_O4dzEr27ItYeCZU3WHw', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', false, '2025-02-12 09:04:13.872911+00', '2025-02-12 09:04:13.872911+00', 'CpAA2Av98ldsUBs-02tcvw', 'ec0c6383-4742-4d2d-943b-6d4d45f24626');


--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: key; Type: TABLE DATA; Schema: pgsodium; Owner: supabase_admin
--



--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: trips; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."trips" ("id", "created_at", "title", "content", "start_date", "end_date", "color", "user_id", "marker") VALUES
	('f8f7c162-1ed3-4b14-8405-2ae0d9f728be', '2025-02-11 20:00:20.469277+00', 'Barcelona', 'trip', '2025-02-07 19:59:24+00', '2025-02-09 19:59:24+00', '#f7c53b', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '🇪🇸');


--
-- Data for Name: travel_posts; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."travel_posts" ("id", "user_id", "title", "content", "latitude", "longitude", "image_urls", "place_id", "place_name", "place_url", "date", "created_at", "updated_at", "trip_id") VALUES
	('84a7d6bb-cd9e-4fb3-8eba-87c2dd92b7d2', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', 'sagrada', 'plz', 41.4043239, 2.1746666, '{cda878df-f6c7-4843-ad7c-14ace3d77c9d/1739308161535.jpg,cda878df-f6c7-4843-ad7c-14ace3d77c9d/1739308161596.jpg}', 'ChIJmyCPhtuipBIRHIgYpfufcN0', 'Sagrada Família', 'https://maps.google.com/?q=Sagrada+Fam%C3%ADlia,+Eixample,+Barcelona,+Spain&ftid=0x12a4a2db868f209b:0xdd709ffba518881c', '2025-02-07 21:08:54+00', '2025-02-11 21:09:21.71127+00', '2025-02-11 21:09:21.71127+00', 'f8f7c162-1ed3-4b14-8405-2ae0d9f728be'),
	('a2bb5650-f6fd-45c5-8389-05bafaf9d41b', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', 'dwadw', 'dad', 19.0177989, 72.84781199999999, '{cda878df-f6c7-4843-ad7c-14ace3d77c9d/1739315843398.jpg}', 'ChIJD82gDtvO5zsR0FuZOVBGikI', 'Dadar', 'https://maps.google.com/?q=Dadar,+Mumbai,+Maharashtra,+India&ftid=0x3be7cedb0ea0cd0f:0x428a465039995bd0', '2025-02-11 23:17:07+00', '2025-02-11 23:17:23.55891+00', '2025-02-11 23:17:23.55891+00', 'f8f7c162-1ed3-4b14-8405-2ae0d9f728be'),
	('e20ee626-a0aa-41a0-b7a8-d461067bbbc8', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', 'sqS', 'Sqs', 43.5930011, -79.6424732, '{cda878df-f6c7-4843-ad7c-14ace3d77c9d/1739315980483.jpg}', 'ChIJlx8AnhRHK4gRvH--ysQTC_U', 'Square One Shopping Centre', 'https://maps.google.com/?cid=17657228499972161468', '2025-02-11 23:19:28+00', '2025-02-11 23:19:40.617199+00', '2025-02-11 23:19:40.617199+00', 'f8f7c162-1ed3-4b14-8405-2ae0d9f728be');


--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id") VALUES
	('travel-images', 'travel-images', NULL, '2025-02-11 21:07:54.095599+00', '2025-02-11 21:07:54.095599+00', true, false, NULL, NULL, NULL);


--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

INSERT INTO "storage"."objects" ("id", "bucket_id", "name", "owner", "created_at", "updated_at", "last_accessed_at", "metadata", "version", "owner_id", "user_metadata") VALUES
	('56bac0e4-e76f-4fc1-a1aa-43c42ef61fc6', 'travel-images', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d/1739308161535.jpg', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '2025-02-11 21:09:21.582084+00', '2025-02-11 21:09:21.582084+00', '2025-02-11 21:09:21.582084+00', '{"eTag": "\"84007ec0fafb2bef4aab63ba283bdb11\"", "size": 859292, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-02-11T21:09:21.570Z", "contentLength": 859292, "httpStatusCode": 200}', '8abf49c6-b214-47a2-8e82-1ea965fc26fd', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '{}'),
	('c5beb540-6d10-4af8-b088-9be7a249b96e', 'travel-images', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d/1739308161596.jpg', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '2025-02-11 21:09:21.617654+00', '2025-02-11 21:09:21.617654+00', '2025-02-11 21:09:21.617654+00', '{"eTag": "\"5f7021557d721506378dd959715acb66\"", "size": 1045921, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-02-11T21:09:21.609Z", "contentLength": 1045921, "httpStatusCode": 200}', '3427145a-4862-40be-af8d-e60ae22cc2d5', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '{}'),
	('468e9d5f-165e-4605-a92c-807d4e21473d', 'travel-images', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d/1739315843398.jpg', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '2025-02-11 23:17:23.460343+00', '2025-02-11 23:17:23.460343+00', '2025-02-11 23:17:23.460343+00', '{"eTag": "\"84007ec0fafb2bef4aab63ba283bdb11\"", "size": 859292, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-02-11T23:17:23.447Z", "contentLength": 859292, "httpStatusCode": 200}', '195a8217-5bcd-4411-b75d-fc148b77840a', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '{}'),
	('91663f01-4032-4ce5-8a2d-3b30f50ebf90', 'travel-images', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d/1739315980483.jpg', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '2025-02-11 23:19:40.520097+00', '2025-02-11 23:19:40.520097+00', '2025-02-11 23:19:40.520097+00', '{"eTag": "\"5f7021557d721506378dd959715acb66\"", "size": 1045921, "mimetype": "image/jpeg", "cacheControl": "max-age=3600", "lastModified": "2025-02-11T23:19:40.510Z", "contentLength": 1045921, "httpStatusCode": 200}', '8b942373-762d-45b3-b44b-e28bc01a188c', 'cda878df-f6c7-4843-ad7c-14ace3d77c9d', '{}');


--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: hooks; Type: TABLE DATA; Schema: supabase_functions; Owner: supabase_functions_admin
--



--
-- Data for Name: secrets; Type: TABLE DATA; Schema: vault; Owner: supabase_admin
--



--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 40, true);


--
-- Name: key_key_id_seq; Type: SEQUENCE SET; Schema: pgsodium; Owner: supabase_admin
--

SELECT pg_catalog.setval('"pgsodium"."key_key_id_seq"', 1, false);


--
-- Name: hooks_id_seq; Type: SEQUENCE SET; Schema: supabase_functions; Owner: supabase_functions_admin
--

SELECT pg_catalog.setval('"supabase_functions"."hooks_id_seq"', 1, false);


--
-- PostgreSQL database dump complete
--

RESET ALL;
